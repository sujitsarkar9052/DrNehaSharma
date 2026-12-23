const impactToggle = document.querySelector(".nav-dropdown-toggle");
const impactDropdown = impactToggle.closest(".nav-dropdown");

function setImpactOpen(isOpen) {
  impactDropdown.classList.toggle("is-open", isOpen);
  impactToggle.setAttribute("aria-expanded", String(isOpen));
}

impactToggle.addEventListener("click", () => {
  setImpactOpen(impactToggle.getAttribute("aria-expanded") === "false");
});

impactDropdown.addEventListener("focusout", (event) => {
  if (!impactDropdown.contains(event.relatedTarget)) setImpactOpen(false);
});

impactDropdown.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && impactToggle.getAttribute("aria-expanded") === "true") {
    impactToggle.focus();
    setImpactOpen(false);
  }
});

document.addEventListener("click", (event) => {
  if (!impactDropdown.contains(event.target)) setImpactOpen(false);
});

const mobileToggle = document.querySelector(".nav-toggle");
const mobileMenu = document.querySelector(".mobile-nav");
const mobileLinks = mobileMenu.querySelectorAll("a");

function setMobileOpen(isOpen) {
  mobileMenu.classList.toggle("is-open", isOpen);
  mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  mobileToggle.setAttribute("aria-expanded", String(isOpen));
  mobileToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  mobileLinks.forEach((link) => {
    link.tabIndex = isOpen ? 0 : -1;
  });
}

mobileToggle.addEventListener("click", () => {
  setMobileOpen(mobileToggle.getAttribute("aria-expanded") === "false");
});

mobileToggle.closest(".site-header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileToggle.getAttribute("aria-expanded") === "true") {
    mobileToggle.focus();
    setMobileOpen(false);
  }
});

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const fields = new FormData(contactForm);
    const subject = fields.get("purpose");
    const body = [
      `Name: ${fields.get("name").trim()}`,
      `Email: ${fields.get("email").trim()}`,
      `Organisation: ${fields.get("organisation").trim()}`,
      "",
      fields.get("message").trim(),
    ].join("\r\n");

    window.location.href = `${contactForm.action}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  contactForm.querySelector(".form-submit").disabled = false;
}
