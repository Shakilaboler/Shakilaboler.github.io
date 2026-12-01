// Fixed-rate mortgage math for the browser version of the Java Mortgage Calculator.
// It follows MortgageCalculator.java step by step:
//   M = P * r / (1 - (1 + r)^-n), or P / n when the rate is 0.
// Money uses exact decimal math (BigInt with 40 decimal places), not floating point.
// The payment and each month's interest are rounded to the cent, half up, like the Java version.

const DIGITS = 40n;
const ONE = 10n ** DIGITS;
const HALF = ONE / 2n;
const CENT = ONE / 100n;

export const LIMITS = Object.freeze({
  maxPrincipal: "1000000000",
  maxRatePercent: "30",
  minYears: 1,
  maxYears: 50,
});

/** Thrown with a message that is safe to show next to the form. */
export class InputError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "InputError";
    this.field = field;
  }
}

/** Turns "200000.50" into a fixed-point BigInt. Returns null for anything else. */
function toFixed(text) {
  const match = /^(\d+)(?:\.(\d+))?$/.exec(text);
  if (!match) return null;
  const fraction = (match[2] ?? "").slice(0, Number(DIGITS)).padEnd(Number(DIGITS), "0");
  return BigInt(match[1]) * ONE + BigInt(fraction);
}

const mul = (a, b) => (a * b) / ONE;
const div = (a, b) => (a * ONE) / b;

function pow(base, exponent) {
  let result = ONE;
  let factor = base;
  let n = exponent;
  while (n > 0) {
    if (n % 2 === 1) result = mul(result, factor);
    factor = mul(factor, factor);
    n = Math.floor(n / 2);
  }
  return result;
}

/** Fixed-point value to whole cents, rounded half up. Values are never negative here. */
const toCents = (value) => (value * 100n + HALF) / ONE;

/** Accepts "200000", "200,000" or "$200,000.50", like InputParser.parseMoney. */
export function parseMoney(text) {
  const cleaned = String(text ?? "")
    .trim()
    .replace(/[$,]/g, "");
  if (!cleaned) throw new InputError("principal", "Please enter an amount.");
  if (cleaned.startsWith("-") && toFixed(cleaned.slice(1)) !== null) {
    throw new InputError("principal", "Principal must be greater than 0.");
  }
  const value = toFixed(cleaned);
  if (value === null) {
    throw new InputError(
      "principal",
      "Please enter a valid amount, for example 200000 or 200,000.",
    );
  }
  if (value === 0n) throw new InputError("principal", "Principal must be greater than 0.");
  if (value > toFixed(LIMITS.maxPrincipal)) {
    throw new InputError("principal", "Principal must be at most 1,000,000,000.");
  }
  if (value % CENT !== 0n) {
    throw new InputError("principal", "Principal can have at most 2 decimal places.");
  }
  return value;
}

/** Accepts "6.5" or "6.5%", like InputParser.parseRate. 0 is allowed. */
export function parseRate(text) {
  const cleaned = String(text ?? "")
    .trim()
    .replace(/%$/, "")
    .trim();
  if (!cleaned) throw new InputError("rate", "Please enter an interest rate.");
  if (cleaned.startsWith("-") && toFixed(cleaned.slice(1)) !== null) {
    throw new InputError("rate", "Interest rate must be between 0 and 30 percent.");
  }
  const value = toFixed(cleaned);
  if (value === null) {
    throw new InputError("rate", "Please enter a valid interest rate, for example 6.5.");
  }
  if (value > toFixed(LIMITS.maxRatePercent)) {
    throw new InputError("rate", "Interest rate must be between 0 and 30 percent.");
  }
  return value;
}

/** Accepts a whole number of years from 1 to 50. */
export function parseYears(text) {
  const cleaned = String(text ?? "").trim();
  if (!cleaned) throw new InputError("years", "Please enter a period in years.");
  if (!/^-?\d+$/.test(cleaned)) {
    throw new InputError("years", "Please enter a whole number of years, for example 30.");
  }
  const years = Number(cleaned);
  if (years < LIMITS.minYears || years > LIMITS.maxYears) {
    throw new InputError("years", "Period must be between 1 and 50 years.");
  }
  return years;
}

/**
 * Calculates the loan from the raw form strings.
 * Money comes back as whole cents in BigInt: the monthly payment, totals and the schedule.
 */
export function calculate(principalText, rateText, yearsText) {
  const principal = parseMoney(principalText);
  const ratePercent = parseRate(rateText);
  const years = parseYears(yearsText);
  const n = years * 12;
  const r = ratePercent / 1200n;

  let exact;
  if (r === 0n) {
    exact = principal / BigInt(n);
  } else {
    const discount = div(ONE, pow(ONE + r, n));
    exact = div(mul(principal, r), ONE - discount);
  }
  const payment = toCents(exact);

  // Each month the interest is rounded to the cent. The last payment clears the balance.
  const schedule = [];
  let balance = principal / CENT;
  let totalPaid = 0n;
  let totalInterest = 0n;
  for (let month = 1; month <= n; month++) {
    const interest = (balance * r + HALF) / ONE;
    let principalPart = payment - interest;
    if (month === n || principalPart > balance) principalPart = balance;
    balance -= principalPart;
    const amount = principalPart + interest;
    totalPaid += amount;
    totalInterest += interest;
    schedule.push({ month, amount, principal: principalPart, interest, balance });
    if (balance === 0n) break;
  }

  return { payment, totalPaid, totalInterest, payments: n, schedule };
}

/** Rolls the monthly schedule up into one row per year. */
export function yearlySchedule(schedule) {
  const rows = [];
  let principal = 0n;
  let interest = 0n;
  schedule.forEach((row, index) => {
    principal += row.principal;
    interest += row.interest;
    if (row.month % 12 === 0 || index === schedule.length - 1) {
      rows.push({ year: Math.ceil(row.month / 12), principal, interest, balance: row.balance });
      principal = 0n;
      interest = 0n;
    }
  });
  return rows;
}

/** Formats cents as US dollars, for example 126414n becomes "$1,264.14". */
export function formatCents(cents) {
  const dollars = (cents / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${dollars}.${(cents % 100n).toString().padStart(2, "0")}`;
}
