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

const BOT_UA_REGEX = /bot|crawl|spider|slurp|headless|lighthouse|pingdom|uptime|gtmetrix|pagespeed|curl|wget|python-requests|axios|node-fetch|facebookexternalhit|whatsapp|bingpreview|bytespider|ahrefs|semrush|mj12bot|dotbot|yandex|baidu/i;

function normalizePageUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    u.searchParams.delete("cb");
    return u.toString();
  } catch {
    return rawUrl.replace(/([?&])cb=\d+(&|$)/g, (_, p1, p2) => (p2 === "&" ? p1 : ""));
  }
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (!ua || BOT_UA_REGEX.test(ua)) {
      return NextResponse.json({ success: true, ignored: "bot_filtered" }, { status: 202, headers: corsHeaders });
    }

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

    // Ignore cache-buster error reload loops (?cb=...) and self/CRM host traffic
    if (/[?&]cb=\d+/.test(String(pageUrl)) || String(pageUrl).includes("crm.learnerskart.com")) {
      return NextResponse.json({ success: true, ignored: "loop_or_internal" }, { status: 202, headers: corsHeaders });
    }

    const cleanUrl = normalizePageUrl(String(pageUrl));
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    if (ip === "127.0.0.1" || ip === "::1") {
      return NextResponse.json({ success: true, ignored: "local_ip" }, { status: 202, headers: corsHeaders });
    }

    // Privacy-conscious anonymized IP hash
    const ipHash = crypto.createHash("sha256").update(ip + "lk_salt_2026").digest("hex").slice(0, 16);

    // Deduplicate rapid reloads from the same IP on the same URL within 60 seconds
    const sixtySecondsAgo = new Date(Date.now() - 60 * 1000);
    const recentSame = await prisma.websiteEvent.findFirst({
      where: {
        ipHash,
        pageUrl: cleanUrl,
        createdAt: { gte: sixtySecondsAgo },
      },
      select: { id: true },
    });

    if (recentSame) {
      return NextResponse.json({ success: true, deduplicated: true, eventId: recentSame.id }, { status: 200, headers: corsHeaders });
    }

    const event = await prisma.websiteEvent.create({
      data: {
        anonymousSessionId,
        eventName,
        pageUrl: cleanUrl,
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
    const cleanWhere = {
      NOT: { pageUrl: { contains: "cb=" } },
    };
    const totalEvents = await prisma.websiteEvent.count({ where: cleanWhere });
    const uniqueVisitors = await prisma.websiteEvent.groupBy({
      by: ["ipHash"],
      where: { ...cleanWhere, ipHash: { not: null } },
    });

    const topPages = await prisma.websiteEvent.groupBy({
      by: ["pageUrl"],
      where: cleanWhere,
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
