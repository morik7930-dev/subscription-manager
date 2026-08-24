"use client";

import { useEffect, useState } from "react";
import { useLocale } from "./LocaleProvider";
import { isSafeHttpUrl } from "@/lib/safe-url";

interface Citation {
  url: string;
  title: string;
}

interface RecommendationContent {
  text: string;
  citations: Citation[];
}

interface RecommendationRow {
  id: number;
  content: string;
  created_at: string;
}

function parseContent(row: RecommendationRow | null): RecommendationContent | null {
  if (!row) return null;
  try {
    return JSON.parse(row.content) as RecommendationContent;
  } catch {
    return { text: row.content, citations: [] };
  }
}

export function RecommendPanel({ subscriptionId }: { subscriptionId: number }) {
  const { locale, intlLocale, t } = useLocale();
  const [row, setRow] = useState<RecommendationRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch(`/api/recommend?subscriptionId=${subscriptionId}`)
      .then((res) => res.json())
      .then((data) => setRow(data.recommendation ?? null))
      .catch(() => {});
  }, [subscriptionId]);

  const errorMessages: Record<string, string> = {
    missing_api_key: t.recommend.errorMissingKey,
    invalid_api_key: t.recommend.errorAuth,
    rate_limited: t.recommend.errorRateLimited,
    api_error: t.recommend.errorApi,
  };

  const runRecommend = async () => {
    setLoading(true);
    setError(null);
    setOpen(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(errorMessages[data.error] ?? t.recommend.errorApi);
        return;
      }
      setRow(data.recommendation);
    } catch {
      setError(t.recommend.errorNetwork);
    } finally {
      setLoading(false);
    }
  };

  const content = parseContent(row);

  return (
    <div className="mt-2">
      <div className="flex items-center gap-3">
        <button onClick={runRecommend} disabled={loading} className="btn btn-outline btn-sm">
          {loading ? t.recommend.researching : row ? t.recommend.researchAgain : t.recommend.researchNew}
        </button>
        {row && !open ? (
          <button onClick={() => setOpen(true)} className="link text-xs">
            {t.recommend.showPrevious}
          </button>
        ) : null}
      </div>

      {open && (error || content) ? (
        <div className="animate-in card mt-3 p-4 text-sm">
          {error ? (
            <p className="text-[var(--status-critical)]">{error}</p>
          ) : content ? (
            <>
              <p className="whitespace-pre-wrap text-[var(--text-primary)]">{content.text}</p>
              {content.citations.length > 0 ? (
                <div className="mt-3 border-t border-[var(--border)] pt-2">
                  <p className="mb-1 text-xs text-[var(--text-muted)]">{t.recommend.sources}</p>
                  <ul className="flex flex-col gap-1">
                    {content.citations.filter((c) => isSafeHttpUrl(c.url)).map((c) => (
                      <li key={c.url}>
                        <a href={c.url} target="_blank" rel="noreferrer" className="link text-xs">
                          {c.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {row ? (
                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  {t.recommend.researchedAt}: {new Date(row.created_at).toLocaleString(intlLocale)}
                </p>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
