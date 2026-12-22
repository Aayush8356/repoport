"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check } from "./Icons";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-form contact-form--sent" role="status">
        <span className="sent-badge" aria-hidden="true">
          <Check />
        </span>
        <h3>Message received.</h3>
        <p>Thanks for reaching out. I&apos;ll get back to you within a day or two — usually sooner.</p>
        <button type="button" className="form-link" onClick={() => setStatus("idle")}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form__head">
        <span>Start a conversation</span>
        <i aria-hidden="true" />
      </div>

      <div className="field">
        <label htmlFor="cf-name">Your name</label>
        <input id="cf-name" name="name" type="text" required minLength={2} maxLength={80} placeholder="Jane Cooper" autoComplete="name" />
      </div>

      <div className="field">
        <label htmlFor="cf-email">Email address</label>
        <input id="cf-email" name="email" type="email" required maxLength={160} placeholder="jane@company.com" autoComplete="email" />
      </div>

      <div className="field">
        <label htmlFor="cf-message">What&apos;s on your mind?</label>
        <textarea
          id="cf-message"
          name="message"
          rows={4}
          required
          minLength={10}
          maxLength={3000}
          placeholder="A role, a project, or a tricky UI problem…"
        />
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="cf-website">Leave this field empty</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <button className="btn btn--accent" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"} <ArrowUpRight />
      </button>
      <p className="contact-form__note">No newsletters, no spam — just a reply from me.</p>
    </form>
  );
}
