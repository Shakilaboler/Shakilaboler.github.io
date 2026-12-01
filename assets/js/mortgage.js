// Mortgage calculator page. The math lives in mortgage-core.js so it can be tested.
import { InputError, calculate, formatCents, yearlySchedule } from "./mortgage-core.js";

const form = document.getElementById("calc-form");
const results = document.getElementById("results");
const schedule = document.getElementById("schedule");
const scheduleBody = document.getElementById("schedule-body");
const fields = ["principal", "rate", "years"];

function clearErrors() {
  for (const name of fields) {
    form.elements[name].removeAttribute("aria-invalid");
    document.getElementById(`${name}-error`).textContent = "";
  }
}

function showError(error) {
  const input = form.elements[error.field];
  input.setAttribute("aria-invalid", "true");
  document.getElementById(`${error.field}-error`).textContent = error.message;
  results.replaceChildren(paragraph("Fix the highlighted field to see the results.", "field-hint"));
  schedule.hidden = true;
  input.focus();
}

function paragraph(text, className) {
  const p = document.createElement("p");
  p.textContent = text;
  if (className) p.className = className;
  return p;
}

function showResults(result) {
  const list = document.createElement("dl");
  list.className = "result-grid";
  const items = [
    ["Monthly payment", formatCents(result.payment)],
    ["Total paid", formatCents(result.totalPaid)],
    ["Total interest", formatCents(result.totalInterest)],
    ["Payments", String(result.payments)],
  ];
  for (const [label, value] of items) {
    const box = document.createElement("div");
    box.className = "result";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    box.append(dt, dd);
    list.append(box);
  }
  results.replaceChildren(list);

  const rows = yearlySchedule(result.schedule).map((row) => {
    const tr = document.createElement("tr");
    const cells = [
      String(row.year),
      formatCents(row.principal),
      formatCents(row.interest),
      formatCents(row.balance),
    ];
    for (const text of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  scheduleBody.replaceChildren(...rows);
  schedule.hidden = false;
}

function run() {
  clearErrors();
  try {
    showResults(
      calculate(form.elements.principal.value, form.elements.rate.value, form.elements.years.value),
    );
  } catch (error) {
    if (error instanceof InputError) {
      showError(error);
    } else {
      throw error;
    }
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  run();
});

// Show the example loan right away.
run();
