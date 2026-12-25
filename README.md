# Is Airbnb enough?

A free check for short-term rental hosts: how many days would your place last if Airbnb bookings stopped?

**[Try it](https://ulnia.github.io/is-airbnb-enough/)** · Made by [Yagiz Bugra Ozyurek](https://yagizbugraozyurek.com)

![A sunlit rental room with a yellow suitcase and a sea view](preview.jpg)

**Status:** prototype, December 2026. No user results yet.

## The bet

Many hosts rely on Airbnb and see no reason to set up direct bookings. I think a host is more likely to act after seeing their own numbers than after reading about the risk.

So the check asks six short questions, shows how many of 30 days the host's other income covers, and gives them a plan for the month. In the room behind the plan, daylight runs out when the money does.

## How it could bring in customers

1. A host finds the check and gets a plan.
2. If they have no booking page of their own, the first step is to set one up, with a link to Lodgify. Hosts who already have one don't see that link.
3. They send the plan to whoever runs the place with them.
4. That person opens it and can check their own place.

Step 4 is the weakest part. Many co-hosts share the same property, so they may have no place of their own to check.

## What I measure

| Step | Event |
|---|---|
| Visited | page view |
| Got a plan | `complete` |
| Showed interest in a booking page | `lodgify-click` |
| Sent the plan | `share` |
| Plan was opened | `shared-open` |
| Recipient started their own check | `shared-start` |

A click on the Lodgify link is interest, not a signup. I can't see what happens after it.

## When I'd stop

**Target:** of the first 30 host visits, at least 12 finish and 3 share.

**If it misses:** I change the idea instead of sending it more traffic.

These numbers are my starting guess, not a benchmark. With so few visits, they can only show whether this is worth a proper test.

## What I'd test next

**"I'm full, try my neighbour."** When a host is booked, they pass a direct enquiry to a trusted host nearby. It only works if other hosts join, so each host has a reason to invite the next one. That makes it a stronger loop than this check, but it needs a group of hosts who know each other to start.

## Privacy

The figures stay in the browser unless the host shares their plan. A shared link holds them after the `#`, which browsers don't send to the server. Visits and clicks are counted with GoatCounter, without cookies.

## How it was made

I chose the problem, the direction and what to cut, and built it with Claude Code. It is plain HTML, CSS and JavaScript, with no framework or build step. The room is drawn live with WebGL.

To run it, open `index.html` in a browser. To test the calculation, run `node plan.test.js`.

---

An independent project, not affiliated with or endorsed by Airbnb or Lodgify. The Lodgify link is unpaid.
