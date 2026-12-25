// Run: node plan.test.js
const assert = require("node:assert");
const { calculate, steps, encode, decode } = require("./plan.js");

const host = { income: 3000, share: 80, costs: 1800, page: "n", guests: "n", other: "n", currency: "EUR" };
const money = (n) => `€${n}`;

assert.deepEqual(calculate(host), { lost: 2400, left: 600, nights: 10, gap: 1200 });
assert.equal(calculate({ income: 3000, share: 100, costs: 1800 }).nights, 0);
assert.equal(calculate({ income: 3000, share: 0, costs: 1800 }).nights, 30);
assert.equal(calculate({ income: 0, share: 50, costs: 0 }).nights, 30);

assert.equal(steps(host, money)[0].cta, true);
assert.equal(steps({ ...host, page: "y" }, money)[0].cta, undefined);
assert.match(steps(host, money)[3].title, /€1200/);

assert.deepEqual(decode(encode(host)), host);
for (const bad of [{ income: "" }, { income: -1 }, { share: 101 }, { costs: "abc" }, { page: "<b>" }, { currency: "XXX" }])
  assert.equal(decode(encode({ ...host, ...bad })), null, JSON.stringify(bad));
assert.equal(decode(""), null);

console.log("ok");
