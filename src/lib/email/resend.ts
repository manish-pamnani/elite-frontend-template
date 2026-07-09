import { Resend } from "resend";

import { getServerEnv } from "@/lib/env";

let cachedClient: Resend | null = null;

/** Lazily instantiated so the API key is only read/validated on the server. */
export function getResendClient(): Resend {
  if (!cachedClient) {
    cachedClient = new Resend(getServerEnv().RESEND_API_KEY);
  }
  return cachedClient;
}
