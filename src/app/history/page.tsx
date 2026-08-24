"use client";

import { useEffect, useState } from "react";
import { Purchase, PurchaseInput, Subscription } from "@/lib/types";
import { formatMoney, totalsByCurrency } from "@/lib/format";
import { compareToLastMonth, forecastYearly, monthlyBreakdown } from "@/lib/spending";
import { StatTile } from "@/components/StatTile";
import { SpendingTrendChart } from "@/components/SpendingTrendChart";
import { PurchaseForm } from "@/components/PurchaseForm";
import { useLocale } from "@/components/LocaleProvider";

export default function HistoryPage() {
  const { locale, t } = useLocale();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    setLoading(true);
    const [subsRes, purchasesRes] = await Promise.all([fetch("/api/subscriptions"), fetch("/api/purchases")]);
    setSubs(await subsRes.json());
    setPurchases(await purchasesRes.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (input: PurchaseInput) => {
    await fetch("/api/purchases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    setShowForm(false);
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t.historyPage.deleteConfirm)) return;
    await fetch(`/api/purchases/${id}`, { method: "DELETE" });
    await load();
  };

  if (loading) {
    return <p className="text-sm text-[var(--text-muted)]">{t.common.loading}</p>;
  }

  const currencies = [...new Set([...subs.map((s) => s.currency), ...purchases.map((p) => p.currency)])];
  const currencyOrder = totalsByCurrency(subs).map((c) => c.currency);
  currencies.sort((a, b) => {
    const ai = currencyOrder.indexOf(a);
    const bi = currencyOrder.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  const sortedPurchases = [...purchases].sort((a, b) => (a.purchased_date < b.purchased_date ? 1 : -1));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">{t.historyPage.title}</h1>
        <button onClick={() => setShowForm((v) => !v)} className="btn btn-primary">
          {showForm ? t.historyPage.closeButton : t.historyPage.addPurchase}
        </button>
      </div>

      {showForm ? (
        <div className="card animate-in p-4">
          <PurchaseForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      ) : null}

      {currencies.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{t.historyPage.empty}</p>
      ) : (
        currencies.map((currency) => {
          const comparison = compareToLastMonth(purchases, currency);
          const forecast = forecastYearly(subs, purchases, currency);
          const trend = monthlyBreakdown(purchases, currency, 6);

          return (
            <div key={currency} className="flex flex-col gap-4">
              {currencies.length > 1 ? (
                <h2 className="text-base font-semibold text-[var(--text-primary)]">{currency}</h2>
              ) : null}

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatTile label={t.historyPage.thisMonth} value={formatMoney(comparison.currentTotal, currency, locale)} />
                <StatTile
                  label={t.historyPage.lastMonth}
                  value={formatMoney(comparison.previousTotal, currency, locale)}
                  sub={`${t.historyPage.delta}: ${comparison.delta >= 0 ? "+" : ""}${formatMoney(
                    comparison.delta,
                    currency,
                    locale
                  )}`}
                />
                <StatTile
                  label={t.historyPage.yearlyForecast}
                  value={formatMoney(forecast.total, currency, locale)}
                  sub={t.historyPage.yearlyForecastNote(forecast.oneTimeMonthsObserved)}
                />
              </section>

              <section>
                <h3 className="mb-3 text-sm font-medium text-[var(--text-secondary)]">{t.historyPage.trendTitle}</h3>
                <div className="card p-4">
                  <SpendingTrendChart
                    data={trend}
                    currency={currency}
                    subscriptionLabel={t.historyPage.subscriptionLabel}
                    oneTimeLabel={t.historyPage.oneTimeLabel}
                  />
                </div>
              </section>
            </div>
          );
        })
      )}

      <section>
        <h3 className="mb-3 text-sm font-medium text-[var(--text-secondary)]">{t.historyPage.listTitle}</h3>
        {sortedPurchases.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">{t.historyPage.empty}</p>
        ) : (
          <div className="flex flex-col gap-2">
            {sortedPurchases.map((p) => (
              <div key={p.id} className="card card-interactive flex items-center justify-between p-3">
                <div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">{p.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {p.purchased_date} ・{" "}
                    {p.kind === "subscription" ? t.historyPage.kindSubscription : t.historyPage.kindOneTime}
                    {p.category ? ` ・ ${p.category}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-[var(--text-primary)]">{formatMoney(p.amount, p.currency, locale)}</span>
                  <button onClick={() => handleDelete(p.id)} className="btn btn-danger btn-sm">
                    {t.common.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
