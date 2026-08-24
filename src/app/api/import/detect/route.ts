import { NextRequest, NextResponse } from "next/server";
import { detectCandidates } from "@/lib/csv-detect";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { csv?: string } | null;
  if (!body?.csv || typeof body.csv !== "string") {
    return NextResponse.json({ error: "csv is required" }, { status: 400 });
  }
  const result = detectCandidates(body.csv);
  return NextResponse.json(result);
}
