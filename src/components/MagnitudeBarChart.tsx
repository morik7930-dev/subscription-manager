"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/format";
import { useLocale } from "./LocaleProvider";
import { Locale } from "@/lib/i18n/dictionaries";

export interface MagnitudeDatum {
  label: string;
  value: number;
}

function TooltipContent({
  active,
  payload,
  currency,
  locale,
  suffix,
}: {
  active?: boolean;
  payload?: { payload: MagnitudeDatum }[];
  currency: string;
  locale: Locale;
  suffix: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0].payload;
  return (
    <div className="card px-3 py-2 text-sm" style={{ background: "var(--surface-raised)", boxShadow: "var(--shadow-md)" }}>
      <div className="font-medium text-[var(--text-primary)]">{datum.label}</div>
      <div className="text-[var(--text-secondary)]">
        {formatMoney(datum.value, currency, locale)} {suffix}
      </div>
    </div>
  );
}

export function MagnitudeBarChart({
  data,
  currency,
}: {
  data: MagnitudeDatum[];
  currency: string;
}) {
  const { locale, t } = useLocale();
  const rowHeight = 40;
  const height = Math.max(data.length * rowHeight, 80);

  if (data.length === 0) {
    return <p className="text-sm text-[var(--text-muted)]">{t.dashboard.noData}</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 56, bottom: 4, left: 4 }}
        barCategoryGap={2}
      >
        <XAxis type="number" hide domain={[0, (max: number) => max * 1.15]} />
        <YAxis
          type="category"
          dataKey="label"
          width={140}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--text-secondary)", fontSize: 13 }}
        />
        <Tooltip
          content={<TooltipContent currency={currency} locale={locale} suffix={t.dashboard.perMonthSuffix} />}
          cursor={{ fill: "var(--gridline)" }}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={24} isAnimationActive={false}>
          {data.map((_, i) => (
            <Cell key={i} fill="var(--series-blue)" />
          ))}
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v: unknown) => (typeof v === "number" ? formatMoney(v, currency, locale) : "")}
            style={{ fill: "var(--text-secondary)", fontSize: 12 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
