import { createCheckout } from "@lemonsqueezy/lemonsqueezy.js";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getServerEnv } from "@/lib/env";
import { configureLemonSqueezy } from "@/lib/payments/lemonsqueezy";

export const runtime = "nodejs";

const createCheckoutSchema = z.object({
  variantId: z.union([z.string(), z.number()]),
  email: z.string().email().optional(),
  redirectUrl: z.string().url().optional(),
});

export async function POST(request: NextRequest) {
  const parsed = createCheckoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const { LEMONSQUEEZY_STORE_ID } = getServerEnv();
  if (!LEMONSQUEEZY_STORE_ID) {
    return NextResponse.json(
      { error: "LEMONSQUEEZY_STORE_ID is not configured." },
      { status: 500 },
    );
  }

  configureLemonSqueezy();

  const { variantId, email, redirectUrl } = parsed.data;

  const { data, error } = await createCheckout(LEMONSQUEEZY_STORE_ID, variantId, {
    checkoutData: email ? { email } : undefined,
    productOptions: redirectUrl ? { redirectUrl } : undefined,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 502 });
  }

  return NextResponse.json({ checkoutUrl: data?.data.attributes.url });
}
