const CURRENCIES = ["EUR", "GBP", "USD"];

function calculate({ income, share, costs }) {
  const lost = (income * share) / 100;
  const left = income - lost;
  // The epsilon stops 17.999999 from flooring to 17.
  const nights = costs === 0 ? 30 : Math.min(30, Math.floor((30 * left) / costs + 1e-9));
  return { lost, left, nights, gap: Math.max(0, costs - left) };
}

function steps(answers, money) {
  const { gap } = calculate(answers);
  return [
    answers.page === "n"
      ? { title: "Have your own booking page by day 3", body: "Photos, house rules, prices and a way to pay. That gives guests somewhere else to book.", cta: true }
      : { title: "Book your own place by day 3", body: "Use your phone and go as far as the payment step. Fix whatever slowed you down." },
    answers.guests === "y"
      ? { title: "Write to past guests by day 10", body: "Only the ones who agreed to hear from you. Offer them your open nights and link to your own page." }
      : { title: "Start a guest list by day 10", body: "Begin with people who found you outside Airbnb, and ask before adding them. Keep Airbnb bookings and messages on Airbnb." },
    answers.other === "y"
      ? { title: "Open more nights elsewhere by day 20", body: "Bring the photos, prices and calendar on your other platform up to date first." }
      : { title: "List on a second platform by day 20", body: "Sync the calendars before you publish, so nobody books a night you've already sold." },
    gap > 0
      ? { title: `Know where ${money(gap)} would come from by day 30`, body: "That's what one month without Airbnb would leave you short. Put part of each payout aside until you have it." }
      : { title: "Try your quietest month by day 30", body: "This month holds up. Run the check again with low-season figures." },
  ];
}

function encode(answers) {
  return new URLSearchParams(answers).toString();
}

// Shared links can be edited by anyone, so every field is checked. Returns null if any is invalid.
function decode(text) {
  const q = new URLSearchParams(text);
  const number = (key, max) => {
    const raw = q.get(key);
    const n = raw ? Number(raw) : NaN;
    return n >= 0 && n <= max ? n : null;
  };
  const answers = { income: number("income", 1e7), share: number("share", 100), costs: number("costs", 1e7) };
  for (const key of ["page", "guests", "other"]) answers[key] = ["y", "n"].includes(q.get(key)) ? q.get(key) : null;
  answers.currency = CURRENCIES.includes(q.get("currency")) ? q.get("currency") : null;
  return Object.values(answers).includes(null) ? null : answers;
}

if (typeof module !== "undefined") module.exports = { calculate, steps, encode, decode };
