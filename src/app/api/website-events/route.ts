import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      anonymousSessionId = crypto.randomUUID(),
      eventName = "page_view",
      pageUrl = "https://www.learnerskart.com/",
      pageTitle,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceCategory = "desktop",
      country = "India",
      city,
    } = body;

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    // Privacy-conscious anonymized IP hash
    const ipHash = crypto.createHash("sha256").update(ip + "lk_salt_2026").digest("hex").slice(0, 16);

    const event = await prisma.websiteEvent.create({
      data: {
        anonymousSessionId,
        eventName,
        pageUrl,
        pageTitle,
        referrer,
        utmSource,
        utmMedium,
        utmCampaign,
        deviceCategory,
        country,
        city,
        ipHash,
      },
    });

    return NextResponse.json({ success: true, eventId: event.id }, { status: 201, headers: corsHeaders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders });
  }
}

export async function GET(req: NextRequest) {
  try {
    const totalEvents = await prisma.websiteEvent.count();
    const uniqueVisitors = await prisma.websiteEvent.groupBy({
      by: ["anonymousSessionId"],
    });

    const topPages = await prisma.websiteEvent.groupBy({
      by: ["pageUrl"],
      _count: { pageUrl: true },
      orderBy: { _count: { pageUrl: "desc" } },
      take: 5,
    });

    return NextResponse.json({
      totalEvents,
      uniqueVisitors: uniqueVisitors.length,
      topPages: topPages.map((p) => ({ url: p.pageUrl, count: p._count.pageUrl })),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
