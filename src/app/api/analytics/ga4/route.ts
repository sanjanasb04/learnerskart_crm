import { NextResponse } from "next/server";
import { getGA4TrafficSummary } from "@/lib/ga4";

export async function GET() {
  try {
    const summary = await getGA4TrafficSummary();
    return NextResponse.json(summary);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
