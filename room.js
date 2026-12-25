// A rental room lit through its balcony doors. time: 0 = morning, 1 = sunset, above 1 = night.
// Returns draw(time, pointerX, pointerY), or null when WebGL is unavailable.
function createRoom(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;

  const fragment = `
// Write whole numbers as 1. and not 1: Windows (D3D11) can reject integers in vec constructors.
precision highp float;
uniform vec2 size, pointer;
uniform float time;

const vec4 DOOR = vec4(.1, 2.3, .02, 2.5); // left, right, bottom, top, in the wall at z = 5
const float WALL = 5.;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float band(float x, float a, float b, float soft) { return smoothstep(a - soft, a + soft, x) * (1. - smoothstep(b - soft, b + soft, x)); }

// How much light passes the door leaves at a point on the wall plane.
float glass(vec2 q, float soft) {
  float mid = (DOOR.x + DOOR.y) * .5;
  float leaves = band(q.x, DOOR.x + .07, mid - .05, soft) + band(q.x, mid + .05, DOOR.y - .07, soft);
  float panes = band(q.y, DOOR.z + .34, 1.86, soft) + band(q.y, 1.92, DOOR.w - .07, soft);
  return leaves * panes;
}
float railing(vec2 q, float soft) {
  float bars = 1. - smoothstep(.012, .012 + soft, abs(fract(q.x / .13) - .5) * .13);
  float top = band(q.y, .93, .98, soft * .5);
  return max(bars * (1. - smoothstep(.93, .94 + soft, q.y)) * clamp(1. - soft * 14., 0., 1.), top);
}

float box(vec3 p, vec3 c, vec3 b, float r) { vec3 q = abs(p - c) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float bed(vec3 p) {
  float folds = .007 * sin(p.x * 9. + p.z * 4. + 2. * sin(p.z * 3.1)) + .005 * sin(p.z * 17. - p.x * 8. + 1.7 * sin(p.x * 5.));
  float duvet = min(box(p, vec3(2.15, .24, 3.55), vec3(.95, .24, .72), .05), box(p, vec3(1.88, .44, 3.55), vec3(.74, .1, .78), .08)) - folds;
  float pillows = min(box(p, vec3(2.78, .6, 3.2), vec3(.21, .12, .32), .11), box(p, vec3(2.76, .6, 3.9), vec3(.21, .12, .32), .11)) - folds;
  return min(duvet, pillows);
}
float towels(vec3 p) { return min(box(p, vec3(1.42, .58, 3.5), vec3(.13, .035, .2), .03), box(p, vec3(1.42, .65, 3.5), vec3(.12, .035, .19), .03)); }
float chair(vec3 p) {
  vec3 q = p - vec3(-.12, 0., 4.12);
  q.xz = mat2(.87, .5, -.5, .87) * q.xz;
  vec3 a = vec3(abs(q.x), q.y, abs(q.z));
  float d = min(box(q, vec3(0., .45, 0.), vec3(.22, .022, .21), .015), box(a, vec3(.19, .22, .18), vec3(.018, .23, .018), .01));
  d = min(d, box(vec3(a.x, q.yz), vec3(.19, .68, .19), vec3(.018, .24, .018), .01));
  return min(d, box(vec3(q.x, abs(q.y - .76), q.z), vec3(0., .1, .19), vec3(.19, .035, .012), .01));
}
float suitcase(vec3 p) {
  vec3 q = p - vec3(.72, 0., 3.85);
  q.xz = mat2(.95, -.3, .3, .95) * q.xz;
  float ax = abs(q.x);
  float d = box(q, vec3(0., .41, 0.), vec3(.21, .31, .12), .05) - .004 * cos(q.x * 90.);
  d = min(d, box(vec3(ax, q.yz), vec3(.08, .8, 0.), vec3(.009, .14, .009), .004));
  d = min(d, box(q, vec3(0., .94, 0.), vec3(.095, .014, .016), .01));
  return min(d, box(vec3(ax, q.y, abs(q.z)), vec3(.15, .05, .07), vec3(.025, .05, .025), .02));
}
float curtains(vec3 p) {
  float x = abs(p.x - 1.2) - 1.27;
  float cloth = box(vec3(x, p.y, p.z + .03 * sin(x * 50.) * (1.2 - .25 * p.y)), vec3(0., 1.32, 4.88), vec3(.17, 1.29, .018), .015) * .5;
  return min(cloth, box(p, vec3(1.2, 2.62, 4.88), vec3(1.56, .014, .014), .01));
}
float pot(vec3 p) { vec3 q = p - vec3(-.62, 0., 4.68); return max(length(q.xz) - .12 - .16 * q.y, abs(q.y - .16) - .16) * .9; }
float leaves(vec3 p) {
  vec3 q = p - vec3(-.62, .3, 4.68);
  float turn = atan(q.z, q.x) / 6.2832 * 7., id = floor(turn), angle = (id + .5) / 7. * 6.2832;
  float tall = .34 + .2 * hash(vec2(mod(id, 7.), 2.));
  float along = dot(q.xz, vec2(cos(angle), sin(angle))) - .05 - .16 * q.y * q.y, across = dot(q.xz, vec2(-sin(angle), cos(angle)));
  return box(vec3(along, q.y, across), vec3(0., tall, 0.), vec3(.007, tall, .045 * (1. - .75 * q.y / tall * .5)), .006) * .6;
}
float lamp(vec3 p) {
  vec3 q = p - vec3(1.3, 2.02, 3.7);
  float shade = max(abs(length(q) - .25) - .008, -q.y) + .003 * sin(q.y * 160.);
  return min(shade * .8, box(q, vec3(0., .6, 0.), vec3(.005, .36, .005), .002));
}
float things(vec3 p) {
  float d = min(min(bed(p), towels(p)), min(chair(p), suitcase(p)));
  return min(d, min(min(curtains(p), pot(p)), min(leaves(p), lamp(p))));
}
vec3 thingPaint(vec3 p) {
  float d = things(p) + .002;
  if (suitcase(p) < d) return p.y < .1 || p.y > .74 ? vec3(.04) : vec3(.72, .36, .03);
  if (chair(p) < d) return vec3(.36, .19, .08) * (.8 + .4 * noise(p.xz * 30. + p.y * 9.));
  if (leaves(p) < d) return vec3(.05, .15, .06) * (.7 + .8 * noise(p.xy * vec2(12., 25.)));
  if (pot(p) < d) return vec3(.55, .5, .42);
  if (towels(p) < d) return vec3(.08, .2, .27);
  if (lamp(p) < d) return vec3(.42, .27, .12);
  if (curtains(p) < d) return vec3(.58, .53, .44);
  return vec3(.68, .65, .6);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - .5 * size) / size.y + .00013; // the offset avoids dividing by a ray of exactly 0
  float narrow = 1. - smoothstep(1.1, 1.3, size.x / size.y);
  vec3 eye = vec3(mix(-.5, .6, narrow) + pointer.x * .14, 1.45 + pointer.y * .06, .75);
  // Shifting the view instead of turning it keeps the walls upright.
  vec3 ray = normalize(vec3(uv.x + narrow * .14, uv.y - .15, 1.12));

  float height = .8 * (1. - min(time, 1.3));
  vec3 sun = normalize(vec3(mix(-.28, .3, time), sin(height), cos(height)));
  float up = smoothstep(-.03, .16, height);
  float dusk = 1. - smoothstep(.05, .5, abs(height));
  float day = smoothstep(-.12, .3, height);
  vec3 sunColor = mix(vec3(1., .36, .12), vec3(1., .9, .74), smoothstep(.05, .6, height)) * up;
  vec3 skyColor = mix(vec3(.035, .055, .11), vec3(.42, .62, .8), day);

  vec3 far = vec3(ray.x > 0. ? 3.05 : -3., ray.y > 0. ? 2.9 : 0., WALL);
  vec3 ts = (far - eye) / ray;
  float t = min(ts.x, min(ts.y, ts.z));
  vec3 p = eye + ray * t, n, paint = vec3(.19, .035, .05);
  bool outside = false;
  float gloss = 0.;

  if (t == ts.z) {
    n = vec3(0., 0., -1.);
    if (p.x > DOOR.x && p.x < DOOR.y && p.y > DOOR.z && p.y < DOOR.w) {
      outside = glass(p.xy, .004) > .5;
      paint = vec3(.5, .46, .38);
    }
  } else if (t == ts.y) {
    n = vec3(0., -sign(ray.y), 0.);
    if (ray.y < 0.) {
      vec2 tile = p.xz / .42, cell = floor(tile), edge = abs(fract(tile) - .5);
      paint = vec3(.52, .27, .16) * (.82 + .3 * hash(cell) + .16 * noise(p.xz * 9.));
      paint *= 1. - .45 * smoothstep(.485, .495, max(edge.x, edge.y));
      gloss = .16;
      vec2 rug = abs(p.xz - vec2(.15, 3.85));
      if (rug.x < 1. && rug.y < .62) {
        float stripe = smoothstep(.45, .5, abs(fract(p.x * 5.) - .5) * 2.) * step(rug.x, .88);
        paint = mix(vec3(.55, .48, .38), vec3(.06, .12, .2), stripe) * (.75 + .4 * noise(p.xz * vec2(30., 90.)));
        gloss = .001;
      }
    }
  } else n = vec3(-sign(ray.x), 0., 0.);
  if (gloss == 0.) paint *= .93 + .14 * noise(p.xy * 3. + p.z * 3.);

  // The furniture is ray marched.
  float s = 0.;
  for (int i = 0; i < 64; i++) {
    float d = things(eye + ray * s);
    if (d < .003 || s > t) break;
    s += d * .9;
  }
  if (s < t) {
    outside = false; gloss = 0.; p = eye + ray * s; paint = thingPaint(p);
    vec2 e = vec2(.006, -.006);
    n = normalize(e.xyy * things(p + e.xyy) + e.yyx * things(p + e.yyx) + e.yxy * things(p + e.yxy) + e.xxx * things(p + e.xxx));
  }

  vec3 color;
  if (outside) {
    float h = ray.y;
    vec3 horizon = mix(mix(vec3(.05, .06, .11), vec3(.95, .42, .2), smoothstep(-.12, .05, height)), vec3(.8, .88, .9), smoothstep(.15, .6, height));
    color = mix(horizon, skyColor * 1.05, smoothstep(0., .32, h));
    float toSun = max(dot(ray, sun), 0.);
    color += sunColor * (.35 * pow(toSun, 40.) + 3. * smoothstep(.9993, .9996, toSun));
    if (h < 0.) {
      float glint = noise(vec2(ray.x * 60. / -h * .06, 7. / -h));
      color = mix(skyColor * vec3(.35, .6, .75), horizon, .35 + .25 * glint);
      color += sunColor * .6 * smoothstep(.55, .9, glint) * exp(-pow((ray.x / ray.z - sun.x / sun.z) * 9., 2.));
    }
    float hill = .035 + .05 * noise(vec2(ray.x * 7. + 3., 1.)) + .012 * noise(vec2(ray.x * 40., 4.));
    if (ray.x > .3 && h > 0. && h < hill * smoothstep(.3, .42, ray.x)) color = mix(horizon * .45, vec3(.03, .05, .06), .55);
    vec2 r = (eye + ray * ((WALL + .5 - eye.z) / ray.z)).xy;
    color = mix(color, vec3(.02, .025, .03) + .05 * skyColor, railing(r, .004));
  } else {
    float direct = 0.;
    if (sun.z > 0. && p.z < WALL - .001) {
      float reach = (WALL - p.z) / sun.z;
      vec2 q = (p + sun * reach).xy, r = (p + sun * (WALL + .5 - p.z) / sun.z).xy;
      direct = glass(q, .004 + reach * .006) * (1. - railing(r, .004 + reach * .006)) * max(dot(n, sun), 0.);
      if (direct > .001) {
        float k = .05;
        for (int i = 0; i < 20; i++) {
          float d = things(p + n * .02 + sun * k);
          direct *= smoothstep(-.004, .015, d);
          k += max(d, .06);
        }
      }
    }
    vec3 toDoor = vec3(1.25, 1.35, WALL) - p;
    float d2 = dot(toDoor, toDoor);
    toDoor /= sqrt(d2);
    float sky = (.12 + .88 * max(dot(n, toDoor), 0.)) * max(toDoor.z, .06) * 4. / (d2 + 1.5);
    // Light bounced off the floor and bed, strongest near them.
    vec3 bounce = sunColor * .5 / (1. + .35 * dot(p - vec3(1.4, .2, 3.2), p - vec3(1.4, .2, 3.2)));
    float corner = smoothstep(-.15, .3, min(min(p.x + 3., 3.05 - p.x), min(p.y, 2.9 - p.y)));
    float contact = s < t ? 1. : mix(1., smoothstep(-.05, .3, things(p)), step(p.y, .01) * .75);
    color = paint * (sunColor * direct * 4.2 + skyColor * sky * 1.5 + bounce * corner + skyColor * .13) * mix(.72, 1., corner) * contact;
    if (gloss > 0.) {
      vec3 m = reflect(ray, n), hit = p + m * ((WALL - p.z) / m.z);
      color += gloss * glass(hit.xy, .12) * mix(skyColor, vec3(.9, .4, .2), dusk * day) * (.4 + .6 * noise(p.xz * 14.));
    }
  }
  color = 1. - exp(-color * 1.75);
  color = pow(color, vec3(1. / 2.2));
  color += (hash(gl_FragCoord.xy) - .5) / 90.;
  gl_FragColor = vec4(color, 1.);
}`;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }"], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const size = uniform("size"), pointer = uniform("pointer"), clock = uniform("time");

  return (time, x, y) => {
    const { clientWidth: w, clientHeight: h } = canvas;
    // shortcut: about 1.1 million pixels at most, raise it if large screens look soft
    const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(1.1e6 / (w * h)));
    const width = Math.round(w * scale), height = Math.round(h * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(size, width, height);
    gl.uniform2f(pointer, x, y);
    gl.uniform1f(clock, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
