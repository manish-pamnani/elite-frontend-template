import { NextResponse, type NextRequest } from "next/server";

import { getDodoClient } from "@/lib/payments/dodo";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const headers = Object.fromEntries(request.headers.entries());

  let event;
  try {
    event = getDodoClient().webhooks.unwrap(rawBody, { headers });
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  switch (event.type) {
    case "payment.succeeded":
      // TODO: grant access / persist the payment to Firestore.
      break;
    case "subscription.active":
    case "subscription.renewed":
    case "subscription.cancelled":
      // TODO: sync subscription state.
      break;
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
