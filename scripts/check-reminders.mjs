import Database from "better-sqlite3";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(here, "..", "data", "app.db");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subscription_id INTEGER REFERENCES subscriptions(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    category TEXT,
    amount REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'JPY',
    purchased_date TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'one_time' CHECK(kind IN ('subscription','one_time')),
    memo TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function parseYMD(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addCycle(date, cycle) {
  const next = new Date(date);
  if (cycle === "yearly") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

function formatMoney(amount, currency) {
  try {
    return new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

function escapeForAppleScript(text) {
  return text.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function notify(title, subtitle, message) {
  if (process.env.DRY_RUN) {
    console.log(`[dry-run notify] ${title} / ${subtitle} / ${message}`);
    return;
  }
  const script = `display notification "${escapeForAppleScript(message)}" with title "${escapeForAppleScript(
    title
  )}" subtitle "${escapeForAppleScript(subtitle)}" sound name "Glass"`;
  execFileSync("osascript", ["-e", script]);
}

const today = new Date();
const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
const tomorrow = new Date(todayMidnight);
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowStr = formatYMD(tomorrow);

const subs = db.prepare("SELECT * FROM subscriptions WHERE next_billing_date IS NOT NULL").all();
const updateStmt = db.prepare("UPDATE subscriptions SET next_billing_date = ? WHERE id = ?");
const logChargeStmt = db.prepare(
  `INSERT INTO purchases (subscription_id, name, category, amount, currency, purchased_date, kind)
   VALUES (@subscription_id, @name, @category, @amount, @currency, @purchased_date, 'subscription')`
);

let dueTomorrow = [];
let chargesLogged = 0;

for (const sub of subs) {
  let d = parseYMD(sub.next_billing_date);
  let changed = false;
  while (d < todayMidnight) {
    logChargeStmt.run({
      subscription_id: sub.id,
      name: sub.name,
      category: sub.category,
      amount: sub.price,
      currency: sub.currency,
      purchased_date: formatYMD(d),
    });
    chargesLogged += 1;
    d = addCycle(d, sub.billing_cycle);
    changed = true;
  }
  if (changed) {
    updateStmt.run(formatYMD(d), sub.id);
  }
  if (formatYMD(d) === tomorrowStr) {
    dueTomorrow.push({ ...sub, next_billing_date: formatYMD(d) });
  }
}

for (const sub of dueTomorrow) {
  notify(
    "サブスク支払い通知",
    sub.name,
    `明日(${sub.next_billing_date})${formatMoney(sub.price, sub.currency)}が引き落とされます`
  );
}

console.log(
  `[check-reminders] ${new Date().toISOString()} checked ${subs.length} subs, ${dueTomorrow.length} due tomorrow, ${chargesLogged} charges logged`
);
