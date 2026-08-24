"use client";

import { useState } from "react";
import { ImportCandidate } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { useLocale } from "@/components/LocaleProvider";

export default function ImportPage() {
  const { locale, t } = useLocale();
  const [mode, setMode] = useState<"direct" | "statement" | "unknown" | null>(null);
  const [candidates, setCandidates] = useState<ImportCandidate[]>([]);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneCount, setDoneCount] = useState<number | null>(null);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    setDoneCount(null);
    try {
      const text = await file.text();
      const res = await fetch("/api/import/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: text }),
      });
      const data = await res.json();
      setMode(data.mode);
      setCandidates(data.candidates ?? []);
      setChecked(new Set((data.candidates ?? []).map((_: ImportCandidate, i: number) => i)));
      if (data.mode === "unknown" || (data.candidates ?? []).length === 0) {
        setError(t.importPage.errorDetect);
      }
    } catch {
      setError(t.importPage.errorRead);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (i: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const handleConfirm = async () => {
    const selected = candidates.filter((_, i) => checked.has(i));
    if (selected.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/import/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidates: selected }),
      });
      const data = await res.json();
      setDoneCount(data.created?.length ?? 0);
      setCandidates([]);
      setMode(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">{t.importPage.title}</h1>

      <div className="card p-4 text-sm text-[var(--text-secondary)]">
        <p className="mb-2 font-medium text-[var(--text-primary)]">{t.importPage.formatTitle}</p>
        <ul className="list-disc pl-5">
          <li>{t.importPage.formatDirect}</li>
          <li>{t.importPage.formatStatement}</li>
        </ul>
      </div>

      <label className="btn btn-primary w-fit cursor-pointer">
        {t.importPage.selectFile}
        <input
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
      </label>

      {loading ? <p className="text-sm text-[var(--text-muted)]">{t.importPage.processing}</p> : null}
      {error ? <p className="text-sm text-[var(--status-critical)]">{error}</p> : null}
      {doneCount !== null ? (
        <p className="text-sm text-[var(--status-good)]">{t.importPage.successAdded(doneCount)}</p>
      ) : null}

      {candidates.length > 0 ? (
        <div className="animate-in flex flex-col gap-3">
          <p className="text-sm text-[var(--text-secondary)]">
            {mode === "direct" ? t.importPage.modeDirect : t.importPage.modeStatement}
          </p>
          <div className="flex flex-col gap-2">
            {candidates.map((c, i) => (
              <label key={i} className="card flex items-start gap-3 p-3">
                <input type="checkbox" checked={checked.has(i)} onChange={() => toggle(i)} className="mt-1" />
                <div className="flex-1">
                  <div className="font-medium text-[var(--text-primary)]">{c.name}</div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    {formatMoney(c.price, c.currency, locale)} /{" "}
                    {c.billing_cycle === "yearly" ? t.billingCycle.perYear : t.billingCycle.perMonth}
                    {c.category ? ` ・ ${c.category}` : ""}
                  </div>
                  {c.occurrences > 1 ? (
                    <div className="text-xs text-[var(--text-muted)]">
                      {t.importPage.occurrences(
                        c.occurrences,
                        c.confidence === "high" ? t.importPage.confidenceHigh : t.importPage.confidenceMedium
                      )}
                    </div>
                  ) : null}
                </div>
              </label>
            ))}
          </div>
          <button onClick={handleConfirm} disabled={loading || checked.size === 0} className="btn btn-primary w-fit">
            {t.importPage.confirmButton(checked.size)}
          </button>
        </div>
      ) : null}
    </div>
  );
}
