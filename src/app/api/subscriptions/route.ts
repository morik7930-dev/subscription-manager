import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Subscription, SubscriptionInput } from "@/lib/types";

export async function GET() {
  const subs = db
    .prepare("SELECT * FROM subscriptions ORDER BY created_at DESC")
    .all() as Subscription[];
  return NextResponse.json(subs);
}

function validate(body: unknown): SubscriptionInput | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.name !== "string" || b.name.trim() === "") return null;
  if (typeof b.price !== "number" || !Number.isFinite(b.price) || b.price < 0) return null;
  if (b.billing_cycle !== "monthly" && b.billing_cycle !== "yearly") return null;
  const currency = typeof b.currency === "string" && b.currency.trim() !== "" ? b.currency.trim() : "JPY";
  return {
    name: b.name.trim(),
    price: b.price,
    currency,
    billing_cycle: b.billing_cycle,
    category: typeof b.category === "string" && b.category.trim() !== "" ? b.category.trim() : null,
    next_billing_date: typeof b.next_billing_date === "string" && b.next_billing_date !== "" ? b.next_billing_date : null,
    memo: typeof b.memo === "string" && b.memo.trim() !== "" ? b.memo.trim() : null,
    cancel_url: typeof b.cancel_url === "string" && b.cancel_url.trim() !== "" ? b.cancel_url.trim() : null,
  };
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const input = validate(body);
  if (!input) {
    return NextResponse.json({ error: "invalid input" }, { status: 400 });
  }

  const result = db
    .prepare(
      `INSERT INTO subscriptions (name, price, currency, billing_cycle, category, next_billing_date, memo, cancel_url)
       VALUES (@name, @price, @currency, @billing_cycle, @category, @next_billing_date, @memo, @cancel_url)`
    )
    .run(input);

  const created = db
    .prepare("SELECT * FROM subscriptions WHERE id = ?")
    .get(result.lastInsertRowid) as Subscription;

  return NextResponse.json(created, { status: 201 });
}
