import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { ImportCandidate, Subscription } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { candidates?: ImportCandidate[] } | null;
  if (!body?.candidates || !Array.isArray(body.candidates)) {
    return NextResponse.json({ error: "candidates is required" }, { status: 400 });
  }

  const insert = db.prepare(
    `INSERT INTO subscriptions (name, price, currency, billing_cycle, category, next_billing_date, memo)
     VALUES (@name, @price, @currency, @billing_cycle, @category, @next_billing_date, @memo)`
  );

  const created: Subscription[] = [];
  const tx = db.transaction((candidates: ImportCandidate[]) => {
    for (const c of candidates) {
      if (!c.name || typeof c.price !== "number") continue;
      const result = insert.run({
        name: c.name,
        price: c.price,
        currency: c.currency || "JPY",
        billing_cycle: c.billing_cycle,
        category: c.category ?? null,
        next_billing_date: c.next_billing_date ?? null,
        memo: null,
      });
      created.push(
        db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(result.lastInsertRowid) as Subscription
      );
    }
  });
  tx(body.candidates);

  return NextResponse.json({ created });
}
