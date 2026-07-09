import DodoPayments from "dodopayments";

import { getServerEnv } from "@/lib/env";

let cachedClient: DodoPayments | null = null;

/** Lazily instantiated Dodo Payments client, scoped to test or live mode via env. */
export function getDodoClient(): DodoPayments {
  if (!cachedClient) {
    const serverEnv = getServerEnv();
    if (!serverEnv.DODO_PAYMENTS_API_KEY) {
      throw new Error("DODO_PAYMENTS_API_KEY is not set.");
    }

    cachedClient = new DodoPayments({
      bearerToken: serverEnv.DODO_PAYMENTS_API_KEY,
      webhookKey: serverEnv.DODO_PAYMENTS_WEBHOOK_SECRET ?? null,
      environment: serverEnv.DODO_PAYMENTS_ENVIRONMENT,
    });
  }

  return cachedClient;
}
