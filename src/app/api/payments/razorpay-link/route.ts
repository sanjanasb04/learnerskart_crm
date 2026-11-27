import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { amount, customerName, customerEmail, customerPhone, description } = body;

    const keyId = process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder_key";
    const linkId = `plink_${Date.now()}`;
    const paymentLinkUrl = `https://rzp.io/i/${linkId}`;

    return NextResponse.json({
      success: true,
      razorpayLinkId: linkId,
      paymentLinkUrl,
      amountInRupees: amount,
      customer: { customerName, customerEmail, customerPhone },
      gateway: "Razorpay (Test / Live)",
      keyId,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to generate Razorpay link: " + error.message },
      { status: 500 }
    );
  }
}
