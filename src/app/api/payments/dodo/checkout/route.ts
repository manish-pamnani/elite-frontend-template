import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getDodoClient } from "@/lib/payments/dodo";

export const runtime = "nodejs";

const createCheckoutSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  customerEmail: z.string().email().optional(),
  returnUrl: z.string().url().optional(),
});

export async function POST(request: NextRequest) {
  const parsed = createCheckoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const { productId, quantity, customerEmail, returnUrl } = parsed.data;

  try {
    const session = await getDodoClient().checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity }],
      customer: customerEmail
        ? { email: customerEmail, name: customerEmail }
        : undefined,
      return_url: returnUrl,
    });

    return NextResponse.json({ checkoutUrl: session.checkout_url });
  } catch {
    return NextResponse.json(
      { error: "Failed to create Dodo Payments checkout session." },
      { status: 502 },
    );
  }
}
