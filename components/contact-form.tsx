"use client";

import { useState } from "react";
import { sendContactEnquiry } from "@/lib/portfolio/contact-actions";

const purposes = [
  "Speaking invitation",
  "Research collaboration",
  "Editorial opportunity",
  "Institutional partnership",
  "Workshop or faculty development",
  "Other professional enquiry",
];

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    organisation: "",
    purpose: purposes[0],
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const result = await sendContactEnquiry(formData);
      if (result.ok) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMessage(
          result.error ||
            "Unable to send your message right now. Please try again or email nvsharma@rediffmail.com directly."
        );
      }
    } catch {
      setStatus("error");
      setErrorMessage("A network error occurred. Please try again or email nvsharma@rediffmail.com directly.");
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      email: "",
      organisation: "",
      purpose: purposes[0],
      message: "",
    });
    setStatus("idle");
    setErrorMessage("");
  };

  if (status === "success") {
    return (
      <div className="contact-form" role="status" aria-live="polite">
        <p className="eyebrow form-eyebrow" style={{ color: "var(--teal)" }}>
          Message sent
        </p>
        <h2 style={{ fontFamily: "var(--serif)", fontSize: "24px", margin: "0 0 12px", fontWeight: 400 }}>
          Thank you for reaching out.
        </h2>
        <p style={{ color: "var(--muted)", fontSize: "14px", lineHeight: 1.6, margin: "0 0 20px" }}>
          Your enquiry has been delivered directly to Dr. Neha Sharma at{" "}
          <strong>nvsharma@rediffmail.com</strong>. A confirmation has also been sent to{" "}
          <strong>{formData.email}</strong>.
        </p>
        <button
          className="pill-outline"
          type="button"
          onClick={handleReset}
          style={{ cursor: "pointer", width: "100%", justifyContent: "center" }}
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} aria-busy={status === "submitting"}>
      <p className="eyebrow form-eyebrow">Enquiry form</p>

      {status === "error" && (
        <div
          role="alert"
          style={{
            padding: "12px 14px",
            marginBottom: "18px",
            borderRadius: "8px",
            background: "#fdecea",
            border: "1px solid #f5c2c7",
            color: "#b3261e",
            fontSize: "13px",
            lineHeight: 1.5,
          }}
        >
          {errorMessage}
        </div>
      )}

      <label className="field">
        Full name
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          autoComplete="name"
          placeholder="e.g. Dr. Jane Smith"
          required
          disabled={status === "submitting"}
        />
      </label>

      <label className="field">
        Email address
        <input
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          placeholder="e.g. jane@institution.edu"
          required
          disabled={status === "submitting"}
        />
      </label>

      <label className="field">
        Organisation
        <input
          name="organisation"
          value={formData.organisation}
          onChange={handleChange}
          autoComplete="organization"
          placeholder="University, research lab or company"
          disabled={status === "submitting"}
        />
      </label>

      <label className="field">
        Purpose
        <select
          name="purpose"
          value={formData.purpose}
          onChange={handleChange}
          disabled={status === "submitting"}
        >
          {purposes.map((purpose) => (
            <option key={purpose} value={purpose}>
              {purpose}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Message
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          placeholder="Share background, relevant dates, or details of your request..."
          required
          disabled={status === "submitting"}
        />
      </label>

      <button
        className="pill form-submit"
        type="submit"
        disabled={status === "submitting"}
        style={{
          cursor: status === "submitting" ? "not-allowed" : "pointer",
          opacity: status === "submitting" ? 0.75 : 1,
        }}
      >
        {status === "submitting" ? "Sending enquiry..." : "Send enquiry"}
      </button>

      <p className="form-note" role="status">
        Queries are delivered directly to Dr. Neha Sharma at{" "}
        <a href="mailto:nvsharma@rediffmail.com" style={{ textDecoration: "underline" }}>
          nvsharma@rediffmail.com
        </a>
        .
      </p>
    </form>
  );
}
