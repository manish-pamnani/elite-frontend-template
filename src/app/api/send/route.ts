import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getServerEnv } from "@/lib/env";
import { getResendClient } from "@/lib/email/resend";
import { ContactEmail } from "@/emails/ContactEmail";

export const runtime = "nodejs";

const sendEmailSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  message: z.string().min(1).max(5000),
  // Honeypot field: real users never fill this in; bots typically do.
  company: z.string().max(0).optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = sendEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten() },
      { status: 422 },
    );
  }

  // Silently accept honeypot-triggered submissions without sending mail.
  if (parsed.data.company) {
    return NextResponse.json({ success: true });
  }

  const { name, email, message } = parsed.data;
  const serverEnv = getServerEnv();

  try {
    const { error } = await getResendClient().emails.send({
      from: serverEnv.RESEND_FROM_EMAIL,
      to: serverEnv.RESEND_FROM_EMAIL,
      replyTo: email,
      subject: `New contact form submission from ${name}`,
      react: ContactEmail({ name, email, message }),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to send email." },
      { status: 500 },
    );
  }
}
