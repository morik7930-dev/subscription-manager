import db from "@/lib/db";
import { Subscription } from "@/lib/types";
import { formatMoney, monthlyAmount, totalsByCategory, totalsByCurrency } from "@/lib/format";
import { StatTile } from "@/components/StatTile";
import { MagnitudeBarChart } from "@/components/MagnitudeBarChart";
import { getDictionary } from "@/lib/i18n/server";
import { findDuplicateCategories, findUnreviewedSubscriptions } from "@/lib/diagnosis";

export default async function DashboardPage() {
  const { locale, t } = await getDictionary();
  const subs = db.prepare("SELECT * FROM subscriptions ORDER BY created_at DESC").all() as Subscription[];

  if (subs.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-[var(--text-secondary)]">{t.dashboard.empty}</p>
      </div>
    );
  }

  const currencyTotals = totalsByCurrency(subs);
  const categoryTotals = totalsByCategory(subs, t.dashboard.uncategorized);

  const reviewedRows = db.prepare("SELECT DISTINCT subscription_id FROM recommendations").all() as {
    subscription_id: number;
  }[];
  const reviewedIds = new Set(reviewedRows.map((r) => r.subscription_id));
  const duplicateGroups = findDuplicateCategories(subs);
  const unreviewed = findUnreviewedSubscriptions(subs, reviewedIds);

  return (
    <div className="flex flex-col gap-10">
      {duplicateGroups.length > 0 || unreviewed.length > 0 ? (
        <section className="card relative overflow-hidden p-4">
          <div
            className="absolute inset-y-0 left-0 w-1"
            style={{ background: "linear-gradient(180deg, #eb6834, var(--status-critical))" }}
          />
          <h2 className="mb-3 text-sm font-medium text-[var(--text-secondary)]">{t.diagnosis.title}</h2>
          <div className="flex flex-col gap-4">
            {duplicateGroups.length > 0 ? (
              <p className="text-sm text-[var(--text-primary)]">{t.diagnosis.duplicateIntro(duplicateGroups.length)}</p>
            ) : null}
            {duplicateGroups.map((group) => (
              <div key={`${group.category}-${group.currency}`} className="text-sm">
                <p className="text-[var(--text-primary)] font-medium">
                  {group.category} ({group.currency})
                </p>
                <ul className="ml-4 list-disc text-[var(--text-secondary)]">
                  {group.subscriptions.map((s) => (
                    <li key={s.id}>
                      {s.name}: {formatMoney(s.monthly, group.currency, locale)} {t.dashboard.perMonthSuffix}
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-[var(--status-critical)]">
                  {t.diagnosis.potentialSavings}: {formatMoney(group.potentialSavings, group.currency, locale)}
                </p>
              </div>
            ))}
            {unreviewed.length > 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                {t.diagnosis.unreviewedIntro(unreviewed.length)}{" "}
                <a href="/subscriptions" className="link">
                  {t.diagnosis.goReview}
                </a>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {currencyTotals.length > 1 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t.dashboard.multiCurrencyNote(subs.length, currencyTotals.length)}
        </p>
      ) : null}

      {currencyTotals.map((currencyTotal) => {
        const subsInCurrency = subs.filter((s) => s.currency === currencyTotal.currency);
        const catsInCurrency = categoryTotals.filter((c) => c.currency === currencyTotal.currency);
        const subscriptionBars = subsInCurrency
          .map((s) => ({ label: s.name, value: monthlyAmount(s) }))
          .sort((a, b) => b.value - a.value);

        return (
          <div key={currencyTotal.currency} className="flex flex-col gap-4">
            {currencyTotals.length > 1 ? (
              <h2 className="text-base font-semibold text-[var(--text-primary)]">{currencyTotal.currency}</h2>
            ) : null}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <StatTile
                label={t.dashboard.monthlyTotal}
                value={formatMoney(currencyTotal.monthly, currencyTotal.currency, locale)}
                sub={t.dashboard.subscriptionCount(subsInCurrency.length)}
              />
              <StatTile
                label={t.dashboard.yearlyTotal}
                value={formatMoney(currencyTotal.yearly, currencyTotal.currency, locale)}
              />
            </section>

            <section>
              <h3 className="mb-3 text-sm font-medium text-[var(--text-secondary)]">{t.dashboard.categoryBreakdown}</h3>
              <div className="card p-4">
                <MagnitudeBarChart
                  data={catsInCurrency.map((c) => ({ label: c.category, value: c.monthly }))}
                  currency={currencyTotal.currency}
                />
              </div>
            </section>

            <section>
              <h3 className="mb-3 text-sm font-medium text-[var(--text-secondary)]">{t.dashboard.perSubscription}</h3>
              <div className="card p-4">
                <MagnitudeBarChart data={subscriptionBars} currency={currencyTotal.currency} />
              </div>
            </section>
          </div>
        );
      })}
    </div>
  );
}
