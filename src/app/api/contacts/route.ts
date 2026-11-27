import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const where: any = {};
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phoneNumber: { contains: search, mode: "insensitive" } },
        { companyName: { contains: search, mode: "insensitive" } },
        { contactCode: { contains: search, mode: "insensitive" } },
      ];
    }

    const contacts = await prisma.contact.findMany({
      where,
      include: {
        deals: { include: { course: true } },
        calls: { orderBy: { callDateTime: "desc" }, take: 1 },
        learnerProfile: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ contacts });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch contacts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { fullName, email, phoneNumber, whatsappNumber, city, state, companyName, jobTitle } = body;

    if (!fullName || !email || !phoneNumber) {
      return NextResponse.json(
        { error: "Full Name, Email, and Phone Number are required" },
        { status: 400 }
      );
    }

    const count = await prisma.contact.count();
    const year = new Date().getFullYear();
    const contactCode = `LK-CNT-${year}-${String(count + 1).padStart(4, "0")}`;

    const contact = await prisma.contact.create({
      data: {
        contactCode,
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        phoneNumber: phoneNumber.trim(),
        whatsappNumber: whatsappNumber?.trim() || null,
        city: city || null,
        state: state || "Karnataka",
        country: "India",
        companyName: companyName || null,
        jobTitle: jobTitle || null,
      },
    });

    return NextResponse.json({ success: true, contact }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create contact" },
      { status: 500 }
    );
  }
}
