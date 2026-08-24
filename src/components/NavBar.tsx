"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "./LocaleProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function NavBar() {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  if (pathname === "/login") return null;

  const links = [
    { href: "/", label: t.nav.dashboard },
    { href: "/subscriptions", label: t.nav.subscriptions },
    { href: "/import", label: t.nav.import },
    { href: "/history", label: t.nav.history },
  ];

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--surface-1)]/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-6 py-3">
        <Link href="/" className="mr-4 flex items-center gap-2 text-[var(--text-primary)]">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ background: "var(--series-blue)", boxShadow: "0 0 0 4px var(--ring-color)" }}
          />
          <span className="font-semibold tracking-tight">{t.appName}</span>
        </Link>
        {links.map((l) => {
          const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className="relative rounded-md px-3 py-1.5 text-sm transition-colors duration-150"
              style={{
                color: active ? "var(--text-primary)" : "var(--text-secondary)",
                background: active ? "var(--gridline)" : "transparent",
                fontWeight: active ? 600 : 400,
              }}
            >
              {l.label}
            </Link>
          );
        })}
        <div className="ml-auto flex items-center gap-3">
          <LanguageSwitcher />
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">
            {t.common.logout}
          </button>
        </div>
      </nav>
    </header>
  );
}
