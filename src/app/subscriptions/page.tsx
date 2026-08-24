"use client";

import { useEffect, useState } from "react";
import { Subscription, SubscriptionInput } from "@/lib/types";
import { formatMoney, monthlyAmount } from "@/lib/format";
import { SubscriptionForm } from "@/components/SubscriptionForm";
import { RecommendPanel } from "@/components/RecommendPanel";
import { useLocale } from "@/components/LocaleProvider";
import { isSafeHttpUrl } from "@/lib/safe-url";

export default function SubscriptionsPage() {
  const { locale, t } = useLocale();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/subscriptions");
    setSubs(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (input: SubscriptionInput) => {
    await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    setShowAddForm(false);
    await load();
  };

  const handleUpdate = async (id: number, input: SubscriptionInput) => {
    await fetch(`/api/subscriptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    setEditingId(null);
    await load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t.subscriptionsPage.deleteConfirm)) return;
    await fetch(`/api/subscriptions/${id}`, { method: "DELETE" });
    await load();
  };

  const sorted = [...subs].sort((a, b) => monthlyAmount(b) - monthlyAmount(a));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">{t.subscriptionsPage.title}</h1>
        <button onClick={() => setShowAddForm((v) => !v)} className="btn btn-primary">
          {showAddForm ? t.subscriptionsPage.closeButton : t.subscriptionsPage.addButton}
        </button>
      </div>

      {showAddForm ? (
        <div className="card animate-in p-4">
          <SubscriptionForm submitLabel={t.common.add} onSubmit={handleCreate} onCancel={() => setShowAddForm(false)} />
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">{t.subscriptionsPage.loading}</p>
      ) : sorted.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{t.subscriptionsPage.empty}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((sub) => (
            <div key={sub.id} className="card card-interactive p-4">
              {editingId === sub.id ? (
                <SubscriptionForm
                  initial={sub}
                  submitLabel={t.common.save}
                  onSubmit={(input) => handleUpdate(sub.id, input)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">{sub.name}</div>
                      <div className="text-sm text-[var(--text-secondary)]">
                        {formatMoney(sub.price, sub.currency, locale)} /{" "}
                        {sub.billing_cycle === "yearly" ? t.billingCycle.perYear : t.billingCycle.perMonth}
                        {sub.category ? ` ・ ${sub.category}` : ""}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {t.subscriptionsPage.monthlyEquivalent}: {formatMoney(monthlyAmount(sub), sub.currency, locale)}
                        {sub.next_billing_date ? ` ・ ${t.subscriptionsPage.nextBilling}: ${sub.next_billing_date}` : ""}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {isSafeHttpUrl(sub.cancel_url) ? (
                        <a href={sub.cancel_url} target="_blank" rel="noreferrer" className="btn btn-danger-solid btn-sm">
                          {t.subscriptionsPage.cancelNow}
                        </a>
                      ) : null}
                      <button onClick={() => setEditingId(sub.id)} className="btn btn-secondary btn-sm">
                        {t.common.edit}
                      </button>
                      <button onClick={() => handleDelete(sub.id)} className="btn btn-danger btn-sm">
                        {t.common.delete}
                      </button>
                    </div>
                  </div>
                  {!isSafeHttpUrl(sub.cancel_url) ? (
                    <p className="mt-2 text-xs text-[var(--text-muted)]">{t.subscriptionsPage.noCancelUrl}</p>
                  ) : null}
                  <RecommendPanel subscriptionId={sub.id} />
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
