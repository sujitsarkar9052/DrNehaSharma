"use client";

import { useActionState } from "react";
import { signInAction } from "@/lib/portfolio/actions";

export function LoginForm() {
  const [state, submit, pending] = useActionState(signInAction, { ok: false });
  return (
    <div className="page-inner">
      <section className="contact-layout" style={{ gridTemplateColumns: "1fr" }}>
        <div style={{ maxWidth: 440 }}>
          <p className="eyebrow" style={{ color: "var(--violet)" }}>
            Restricted area · Encrypted session
          </p>
          <h1 className="contact-title">
            Portfolio <em>editor.</em>
          </h1>
          <p className="contact-copy">
            Sign in with the owner account to visually edit this portfolio.
            Protected by rate limiting, timing attack guards, and AES-256-GCM encrypted sessions.
          </p>
          <form action={submit} className="contact-form" aria-busy={pending}>
            <label className="field">
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={pending}
              />
            </label>
            <label className="field">
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                disabled={pending}
              />
            </label>
            {state.error && (
              <p className="em-error" role="alert" style={{ whiteSpace: "pre-wrap" }}>
                {state.error}
              </p>
            )}
            <button
              className="pill form-submit"
              type="submit"
              disabled={pending}
              style={{
                cursor: pending ? "not-allowed" : "pointer",
                opacity: pending ? 0.75 : 1,
              }}
            >
              {pending ? "Authenticating…" : "Sign in"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
