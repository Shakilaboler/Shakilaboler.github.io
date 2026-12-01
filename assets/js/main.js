// Shared behavior for every page: mobile menu, footer year and the GitHub bio.
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Show the current GitHub bio when it loads. The page already has a written bio,
  // so a slow or failed request changes nothing for the visitor.
  const bio = document.getElementById("bio");
  if (bio && "fetch" in window) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    fetch("https://api.github.com/users/Shakilaboler", {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((user) => {
        if (user && typeof user.bio === "string" && user.bio.trim().length > 20) {
          bio.textContent = user.bio.trim();
        }
      })
      .catch(() => {
        // Keep the written bio.
      })
      .finally(() => clearTimeout(timer));
  }
})();
