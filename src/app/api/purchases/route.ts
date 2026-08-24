import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Purchase, PurchaseInput } from "@/lib/types";

export async function GET() {
  const purchases = db
    .prepare("SELECT * FROM purchases ORDER BY purchased_date DESC, id DESC")
    .all() as Purchase[];
  return NextResponse.json(purchases);
}

function validate(body: unknown): PurchaseInput | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.name !== "string" || b.name.trim() === "") return null;
  if (typeof b.amount !== "number" || !Number.isFinite(b.amount) || b.amount < 0) return null;
  if (typeof b.purchased_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.purchased_date)) return null;
  const currency = typeof b.currency === "string" && b.currency.trim() !== "" ? b.currency.trim() : "JPY";
  return {
    name: b.name.trim(),
    amount: b.amount,
    currency,
    purchased_date: b.purchased_date,
    category: typeof b.category === "string" && b.category.trim() !== "" ? b.category.trim() : null,
    memo: typeof b.memo === "string" && b.memo.trim() !== "" ? b.memo.trim() : null,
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
      `INSERT INTO purchases (subscription_id, name, category, amount, currency, purchased_date, kind, memo)
       VALUES (NULL, @name, @category, @amount, @currency, @purchased_date, 'one_time', @memo)`
    )
    .run(input);

  const created = db.prepare("SELECT * FROM purchases WHERE id = ?").get(result.lastInsertRowid) as Purchase;

  return NextResponse.json(created, { status: 201 });
}
