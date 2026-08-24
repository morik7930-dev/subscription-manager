"use client";

import { useState } from "react";
import { PurchaseInput } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function PurchaseForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (input: PurchaseInput) => Promise<void>;
  onCancel: () => void;
}) {
  const { t } = useLocale();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("JPY");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(today());
  const [memo, setMemo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(amount);
    if (!name.trim() || !Number.isFinite(amountNum) || amountNum < 0) {
      setError(t.form.validationError);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        amount: amountNum,
        currency: currency.trim() || "JPY",
        category: category.trim() || null,
        purchased_date: date,
        memo: memo.trim() || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {error ? <p className="text-sm text-[var(--status-critical)]">{error}</p> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.historyPage.purchaseName}
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.category}
          <input
            className="field"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={t.historyPage.categoryPlaceholder}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.price}
          <input
            className="field"
            type="number"
            min={0}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.currency}
          <input className="field" value={currency} onChange={(e) => setCurrency(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.historyPage.purchaseDate}
          <input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
        {t.form.memo}
        <input className="field" value={memo} onChange={(e) => setMemo(e.target.value)} />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? t.common.saving : t.common.add}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          {t.common.cancel}
        </button>
      </div>
    </form>
  );
}
