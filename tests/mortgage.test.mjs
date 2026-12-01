// The browser calculator must match the Java Mortgage Calculator to the cent.
// Expected values come from running MortgageCalculatorV1.1 (Java 21, BigDecimal).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { InputError, calculate, formatCents, yearlySchedule } from "../assets/js/mortgage-core.js";

const JAVA_RESULTS = [
  ["200000", "6.5", "30", "$1,264.14", "$455,085.82", "$255,085.82"],
  ["100000", "5", "15", "$790.79", "$142,343.24", "$42,343.24"],
  ["300000", "7", "30", "$1,995.91", "$718,524.05", "$418,524.05"],
  ["120000", "0", "10", "$1,000.00", "$120,000.00", "$0.00"],
  ["250000.50", "4.125", "20", "$1,531.47", "$367,553.32", "$117,552.82"],
  ["1000", "29.99", "1", "$97.48", "$1,169.80", "$169.80"],
  ["999999999.99", "30", "50", "$25,000,009.20", "$14,999,587,032.95", "$13,999,587,032.96"],
  ["5000", "3.333", "7", "$66.82", "$5,612.81", "$612.81"],
  ["100", "0", "50", "$0.17", "$100.00", "$0.00"],
];

describe("mortgage calculator", () => {
  for (const [principal, rate, years, payment, totalPaid, totalInterest] of JAVA_RESULTS) {
    it(`matches Java for ${principal} at ${rate}% for ${years} years`, () => {
      const result = calculate(principal, rate, years);
      assert.equal(formatCents(result.payment), payment);
      assert.equal(formatCents(result.totalPaid), totalPaid);
      assert.equal(formatCents(result.totalInterest), totalInterest);
      assert.equal(result.schedule.at(-1).balance, 0n);
    });
  }

  it("accepts commas, a dollar sign and a percent sign", () => {
    assert.equal(formatCents(calculate("$200,000", "6.5%", "30").payment), "$1,264.14");
  });

  it("matches the Java yearly schedule", () => {
    const rows = yearlySchedule(calculate("100000", "5", "15").schedule);
    assert.equal(rows.length, 15);
    const last = rows.at(-1);
    assert.equal(formatCents(last.principal), "$9,238.37");
    assert.equal(formatCents(last.interest), "$252.15");
    assert.equal(formatCents(last.balance), "$0.00");
    assert.equal(formatCents(rows[12].balance), "$18,026.12");
  });

  it("rejects bad input with the Java messages", () => {
    const cases = [
      [["", "5", "30"], "principal", "Please enter an amount."],
      [["0", "5", "30"], "principal", "Principal must be greater than 0."],
      [["-5", "5", "30"], "principal", "Principal must be greater than 0."],
      [["100.123", "5", "30"], "principal", "Principal can have at most 2 decimal places."],
      [["2000000000", "5", "30"], "principal", "Principal must be at most 1,000,000,000."],
      [
        ["abc", "5", "30"],
        "principal",
        "Please enter a valid amount, for example 200000 or 200,000.",
      ],
      [["1000", "31", "30"], "rate", "Interest rate must be between 0 and 30 percent."],
      [["1000", "-1", "30"], "rate", "Interest rate must be between 0 and 30 percent."],
      [["1000", "x", "30"], "rate", "Please enter a valid interest rate, for example 6.5."],
      [["1000", "5", "51"], "years", "Period must be between 1 and 50 years."],
      [["1000", "5", "0"], "years", "Period must be between 1 and 50 years."],
      [["1000", "5", "2.5"], "years", "Please enter a whole number of years, for example 30."],
    ];
    for (const [args, field, message] of cases) {
      assert.throws(
        () => calculate(...args),
        (error) =>
          error instanceof InputError && error.field === field && error.message === message,
      );
    }
  });
});
