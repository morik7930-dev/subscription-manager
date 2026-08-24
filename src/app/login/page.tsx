"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";

export default function LoginPage() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.status === 429) {
        setError(t.login.errorRateLimited);
        return;
      }
      if (!res.ok) {
        setError(t.login.errorInvalidPassword);
        return;
      }
      const next = searchParams.get("next") || "/";
      router.push(next);
      router.refresh();
    } catch {
      setError(t.login.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="card animate-in flex w-full max-w-sm flex-col gap-4 p-7"
        style={{ boxShadow: "var(--shadow-lg)" }}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <span
            className="inline-block h-3 w-3 rounded-full"
            style={{ background: "var(--series-blue)", boxShadow: "0 0 0 6px var(--ring-color)" }}
          />
          <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">{t.login.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t.login.subtitle}</p>
        </div>
        {error ? <p className="text-sm text-[var(--status-critical)]">{error}</p> : null}
        <input type="text" name="username" autoComplete="username" value="subscription-manager" readOnly className="sr-only" />
        <label className="flex flex-col gap-1.5 text-sm text-[var(--text-secondary)]">
          {t.login.passwordLabel}
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="field"
          />
        </label>
        <button type="submit" disabled={submitting} className="btn btn-primary w-full">
          {submitting ? t.login.submitting : t.login.submit}
        </button>
      </form>
    </div>
  );
}
