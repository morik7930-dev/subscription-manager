import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Subscription } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const existing = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(id) as
    | Subscription
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const body = (await req.json().catch(() => ({}))) as Partial<Subscription>;
  const next: Subscription = {
    ...existing,
    name: typeof body.name === "string" && body.name.trim() !== "" ? body.name.trim() : existing.name,
    price: typeof body.price === "number" && Number.isFinite(body.price) && body.price >= 0 ? body.price : existing.price,
    currency: typeof body.currency === "string" && body.currency.trim() !== "" ? body.currency.trim() : existing.currency,
    billing_cycle:
      body.billing_cycle === "monthly" || body.billing_cycle === "yearly"
        ? body.billing_cycle
        : existing.billing_cycle,
    category: body.category === null ? null : typeof body.category === "string" ? body.category.trim() || null : existing.category,
    next_billing_date:
      body.next_billing_date === null
        ? null
        : typeof body.next_billing_date === "string"
        ? body.next_billing_date || null
        : existing.next_billing_date,
    memo: body.memo === null ? null : typeof body.memo === "string" ? body.memo.trim() || null : existing.memo,
    cancel_url:
      body.cancel_url === null
        ? null
        : typeof body.cancel_url === "string"
        ? body.cancel_url.trim() || null
        : existing.cancel_url,
  };

  db.prepare(
    `UPDATE subscriptions SET name=@name, price=@price, currency=@currency, billing_cycle=@billing_cycle,
     category=@category, next_billing_date=@next_billing_date, memo=@memo, cancel_url=@cancel_url WHERE id=@id`
  ).run(next);

  return NextResponse.json(next);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  db.prepare("DELETE FROM subscriptions WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
