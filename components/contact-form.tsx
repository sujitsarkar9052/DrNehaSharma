"use client";

import { useState } from "react";

const purposes = [
  "Speaking invitation",
  "Research collaboration",
  "Editorial opportunity",
  "Institutional partnership",
  "Workshop or faculty development",
  "Other professional enquiry",
];

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <form
      className="contact-form"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <p className="eyebrow form-eyebrow">Enquiry form</p>
      <label className="field">Full name<input name="name" autoComplete="name" required /></label>
      <label className="field">Email address<input name="email" type="email" autoComplete="email" required /></label>
      <label className="field">Organisation<input name="organisation" autoComplete="organization" /></label>
      <label className="field">
        Purpose
        <select name="purpose" defaultValue={purposes[0]}>{purposes.map((purpose) => <option key={purpose}>{purpose}</option>)}</select>
      </label>
      <label className="field">Message<textarea name="message" required /></label>
      <button className="pill form-submit" type="submit">Send enquiry</button>
      <p className="form-note" role="status">
        {submitted
          ? "Thanks—your enquiry is ready to connect to a form service or inbox."
          : "This form is a design placeholder. Connect it to your preferred form service before publishing."}
      </p>
    </form>
  );
}
