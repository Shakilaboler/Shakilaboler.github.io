// Contact form. Sends through EmailJS, so the site needs no server.
// The EmailJS public key is meant to be public. Limit it to this domain in the
// EmailJS dashboard (Account > Security > Allowed origins) so it cannot be reused elsewhere.
(function () {
  "use strict";

  const EMAILJS = {
    publicKey: "DTfZItrLZrAXgAYye",
    serviceId: "service_9onoogo",
    templateId: "template_pfjb09s",
  };

  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!form || !status) return;

  const submit = form.querySelector('button[type="submit"]');
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setStatus = (message, kind) => {
    status.textContent = message;
    status.classList.toggle("is-success", kind === "success");
    status.classList.toggle("is-error", kind === "error");
  };

  const clearError = (field) => {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
    const old = document.getElementById(`${field.id}-error`);
    if (old) old.remove();
  };

  const showError = (field, message) => {
    clearError(field);
    const error = document.createElement("p");
    error.id = `${field.id}-error`;
    error.className = "field-error";
    error.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", error.id);
    field.insertAdjacentElement("afterend", error);
  };

  const validate = () => {
    const name = form.elements.namedItem("name");
    const email = form.elements.namedItem("email");
    const message = form.elements.namedItem("message");
    const problems = [];

    [name, email, message].forEach(clearError);
    if (!name.value.trim()) problems.push([name, "Please enter your name."]);
    if (!EMAIL_PATTERN.test(email.value.trim())) {
      problems.push([email, "Please enter a valid email address."]);
    }
    if (message.value.trim().length < 10) {
      problems.push([message, "Please write a message of at least 10 characters."]);
    }
    problems.forEach(([field, text]) => showError(field, text));
    if (problems.length) problems[0][0].focus();
    return problems.length === 0;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validate()) {
      setStatus("Please fix the highlighted fields.", "error");
      return;
    }
    if (!window.emailjs) {
      setStatus(
        "The message service did not load. Please try again or reach me on LinkedIn.",
        "error",
      );
      return;
    }

    submit.disabled = true;
    submit.textContent = "Sending...";
    setStatus("Sending your message...", null);
    try {
      await window.emailjs.sendForm(EMAILJS.serviceId, EMAILJS.templateId, form, {
        publicKey: EMAILJS.publicKey,
      });
      form.reset();
      setStatus("Thank you. Your message was sent. I will reply by email soon.", "success");
    } catch {
      setStatus(
        "Sorry, the message could not be sent. Please try again or reach me on LinkedIn.",
        "error",
      );
    } finally {
      submit.disabled = false;
      submit.textContent = "Send Message";
    }
  });
})();
