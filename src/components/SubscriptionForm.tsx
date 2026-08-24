"use client";

import { useState } from "react";
import { BillingCycle, SubscriptionInput } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

export function SubscriptionForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial?: Partial<SubscriptionInput>;
  onSubmit: (input: SubscriptionInput) => Promise<void>;
  onCancel?: () => void;
  submitLabel: string;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState(initial?.price?.toString() ?? "");
  const [currency, setCurrency] = useState(initial?.currency ?? "JPY");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initial?.billing_cycle ?? "monthly");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [nextBillingDate, setNextBillingDate] = useState(initial?.next_billing_date ?? "");
  const [memo, setMemo] = useState(initial?.memo ?? "");
  const [cancelUrl, setCancelUrl] = useState(initial?.cancel_url ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLocale();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(price);
    if (!name.trim() || !Number.isFinite(priceNum) || priceNum < 0) {
      setError(t.form.validationError);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        price: priceNum,
        currency: currency.trim() || "JPY",
        billing_cycle: billingCycle,
        category: category.trim() || null,
        next_billing_date: nextBillingDate || null,
        memo: memo.trim() || null,
        cancel_url: cancelUrl.trim() || null,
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
          {t.form.name}
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.category}
          <input
            className="field"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={t.form.categoryPlaceholder}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.price}
          <input
            className="field"
            type="number"
            min={0}
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.currency}
          <input className="field" value={currency} onChange={(e) => setCurrency(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.billingCycle}
          <select
            className="field"
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
          >
            <option value="monthly">{t.billingCycle.monthly}</option>
            <option value="yearly">{t.billingCycle.yearly}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          {t.form.nextBillingDate}
          <input
            className="field"
            type="date"
            value={nextBillingDate}
            onChange={(e) => setNextBillingDate(e.target.value)}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
        {t.form.cancelUrl}
        <input
          className="field"
          type="url"
          value={cancelUrl}
          onChange={(e) => setCancelUrl(e.target.value)}
          placeholder={t.form.cancelUrlPlaceholder}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
        {t.form.memo}
        <input className="field" value={memo} onChange={(e) => setMemo(e.target.value)} />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? t.common.saving : submitLabel}
        </button>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            {t.common.cancel}
          </button>
        ) : null}
      </div>
    </form>
  );
}
