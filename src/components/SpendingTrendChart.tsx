"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "@/lib/format";
import { useLocale } from "./LocaleProvider";
import { MonthlyBreakdown } from "@/lib/spending";
import { Locale } from "@/lib/i18n/dictionaries";

function TooltipContent({
  active,
  payload,
  label,
  currency,
  locale,
  subLabel,
  oneTimeLabel,
}: {
  active?: boolean;
  payload?: { payload: MonthlyBreakdown }[];
  label?: string;
  currency: string;
  locale: Locale;
  subLabel: string;
  oneTimeLabel: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0].payload;
  return (
    <div className="card px-3 py-2 text-sm" style={{ background: "var(--surface-raised)", boxShadow: "var(--shadow-md)" }}>
      <div className="font-medium text-[var(--text-primary)]">{label}</div>
      <div className="text-[var(--text-secondary)]">
        {subLabel}: {formatMoney(datum.subscriptionTotal, currency, locale)}
      </div>
      <div className="text-[var(--text-secondary)]">
        {oneTimeLabel}: {formatMoney(datum.oneTimeTotal, currency, locale)}
      </div>
    </div>
  );
}

export function SpendingTrendChart({
  data,
  currency,
  subscriptionLabel,
  oneTimeLabel,
}: {
  data: MonthlyBreakdown[];
  currency: string;
  subscriptionLabel: string;
  oneTimeLabel: string;
}) {
  const { locale } = useLocale();

  return (
    <div>
      <div className="mb-2 flex items-center gap-4 text-xs text-[var(--text-secondary)]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "var(--series-blue)" }} />
          {subscriptionLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "#eb6834" }} />
          {oneTimeLabel}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 8 }} barCategoryGap={8}>
          <CartesianGrid vertical={false} stroke="var(--gridline)" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
          />
          <YAxis hide />
          <Tooltip
            content={
              <TooltipContent currency={currency} locale={locale} subLabel={subscriptionLabel} oneTimeLabel={oneTimeLabel} />
            }
            cursor={{ fill: "var(--gridline)" }}
          />
          <Bar dataKey="subscriptionTotal" stackId="spend" fill="var(--series-blue)" radius={[0, 0, 0, 0]} maxBarSize={32} isAnimationActive={false} />
          <Bar dataKey="oneTimeTotal" stackId="spend" fill="#eb6834" radius={[4, 4, 0, 0]} maxBarSize={32} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
