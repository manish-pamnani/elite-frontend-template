import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

import { getServerEnv } from "@/lib/env";

export const runtime = "nodejs";

function isValidSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody).digest("hex"), "utf8");
  const received = Buffer.from(signatureHeader, "utf8");

  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}

export async function POST(request: NextRequest) {
  const { LEMONSQUEEZY_WEBHOOK_SECRET } = getServerEnv();
  if (!LEMONSQUEEZY_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "LEMONSQUEEZY_WEBHOOK_SECRET is not configured." },
      { status: 500 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!signature || !isValidSignature(rawBody, signature, LEMONSQUEEZY_WEBHOOK_SECRET)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  const payload = JSON.parse(rawBody) as {
    meta: { event_name: string };
    data: unknown;
  };

  switch (payload.meta.event_name) {
    case "order_created":
      // TODO: grant access / persist the order to Firestore.
      break;
    case "subscription_created":
    case "subscription_updated":
    case "subscription_cancelled":
      // TODO: sync subscription state.
      break;
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
