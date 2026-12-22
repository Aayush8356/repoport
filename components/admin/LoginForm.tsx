"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight } from "@/components/Icons";

export function LoginForm({ next }: { next: string }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not sign you in.");
      window.location.assign(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign you in.");
      setBusy(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div className="admin-field">
        <label className="admin-field__label" htmlFor="admin-password">
          Admin password
        </label>
        <div className="password-input">
          <input
            id="admin-password"
            className="input"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            autoFocus
            required
          />
          <button
            type="button"
            className="password-input__toggle"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      {error ? (
        <p className="admin-error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="admin-btn admin-btn--primary admin-btn--large" disabled={busy || password.length === 0}>
        {busy ? "Signing in…" : "Enter the studio"} <ArrowUpRight />
      </button>
    </form>
  );
}
