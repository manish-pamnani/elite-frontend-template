# Elite Frontend Template

A production-ready Next.js 15 (App Router) starting point wired for rapid MVP
velocity: Firebase (Auth + Firestore), Sanity CMS, Resend transactional email,
Google Analytics, and two payment gateways (Lemon Squeezy, Dodo Payments) —
all behind strict TypeScript and a single validated environment layer.

## Stack

- **Next.js 15** — App Router, Server Components, Route Handlers
- **TypeScript** — `strict: true`, `noUncheckedIndexedAccess`, ESLint bans `any`
- **Tailwind CSS v4**
- **Zustand** — global client state (see [Zustand vs Redux](#why-zustand-over-redux))
- **Zod** — schema validation for env vars, Firestore documents, API payloads
- **Firebase** (client SDK) — Auth + Firestore
- **Sanity** — headless CMS, fetched from Server Components
- **Resend** + **react-email** — transactional email
- **@next/third-parties/google** — Google Analytics with zero CWV impact
- **Lemon Squeezy** + **Dodo Payments** — parallel payment integrations for A/B testing providers

## Project structure

```
src/
  app/
    api/
      send/route.ts                    # Resend + react-email endpoint
      payments/
        lemonsqueezy/checkout/route.ts # create a LS checkout
        lemonsqueezy/webhook/route.ts  # verify + handle LS webhooks
        dodo/checkout/route.ts         # create a Dodo checkout session
        dodo/webhook/route.ts          # verify + handle Dodo webhooks
    layout.tsx                          # mounts AuthProvider + GoogleAnalytics
    page.tsx
  components/
    providers/AuthProvider.tsx          # bridges Firebase Auth -> useAuthStore
  emails/
    ContactEmail.tsx                    # react-email template
  hooks/
    useFirestoreDocument.ts             # typed, Zod-validated single-doc fetch
    useFirestoreCollection.ts           # typed, Zod-validated query fetch
  lib/
    env.ts                              # single source of truth for all env vars
    utils/cn.ts                         # clsx + tailwind-merge
    firebase/
      client.ts                         # Firebase app/auth/firestore singletons
      firestore.ts                      # generic schema-validated CRUD factory
    sanity/
      client.ts                         # next-sanity client
      fetch.ts                          # Server Component fetch w/ cache tags
      image.ts                          # image URL builder
      queries.ts                        # example GROQ queries + schemas
    email/resend.ts                     # Resend client
    payments/
      lemonsqueezy.ts                   # SDK setup
      dodo.ts                           # SDK client factory
  stores/
    useAuthStore.ts                     # global auth state
  types/
    user.ts                             # AuthUser / UserProfile Zod schemas
```

**Separation of concerns**: `lib/` never imports from `components/` or
`app/`. Client state (`stores/`) is populated by side-effectful bridges
(`components/providers/`), never by service modules directly. API routes are
thin — validation with Zod, delegate to `lib/`, return a typed response.

## Why Zustand over Redux

For an MVP template optimized for velocity, Zustand wins on every axis that
matters at this stage:

- **No boilerplate ceremony.** No action types, no reducers, no
  `combineReducers`, no `Provider` wrapping the tree. `useAuthStore.ts` is
  ~25 lines and is the entire auth state layer.
- **No Context re-render tax.** Redux (and React Context generally) forces
  either whole-tree re-renders or manual `useSelector`/`memo` tuning.
  Zustand's subscription model means a component that reads `user` doesn't
  re-render when `isInitializing` changes.
- **Trivial to expand later.** Redux's value shows up at scale — strict
  action auditing, time-travel debugging, middleware pipelines for large
  teams. If this project graduates past MVP into that territory, Zustand's
  API surface is a subset of what you'd migrate toward (or you adopt
  Zustand's own middleware: `persist`, `devtools`, `immer`), rather than a
  full rewrite.
- **Works outside React.** `useAuthStore.getState()` is callable from plain
  `.ts` modules (e.g. an API client interceptor) without hooks — something
  Context-based state can't do without extra plumbing.

The trade-off: Redux's opinionated structure enforces discipline on large
teams shipping years of features. That's not this template's problem yet —
premature structure here would slow down exactly the velocity an MVP needs.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Then fill in each service below. `src/lib/env.ts` validates all of these at
startup with Zod — missing or malformed values fail fast with a clear error
instead of surfacing as a runtime `undefined`.

#### Firebase

1. Go to the [Firebase Console](https://console.firebase.google.com/) → create/select a project.
2. **Project settings → General → Your apps** → add a Web app.
3. Copy the `firebaseConfig` values into the `NEXT_PUBLIC_FIREBASE_*` vars.
4. Enable **Authentication** → sign-in methods you need (Email/Password, Google, etc.).
5. Create a **Firestore Database** (production or test mode).
6. Set Firestore security rules to match your `types/` schemas before going live — this template validates shape client-side with Zod, but Firestore rules are still your authorization boundary.

#### Sanity

1. Run `npx sanity@latest init` (or create a project at [sanity.io/manage](https://www.sanity.io/manage)) to get a project ID and dataset.
2. Set `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`.
3. If you need to read draft/private content, generate a **Viewer** token under **API → Tokens** and set `SANITY_API_READ_TOKEN`.
4. Model your schema in a separate Sanity Studio project (or `sanity/` folder) and update `src/lib/sanity/queries.ts` to match.
5. For on-demand revalidation, add a webhook in Sanity pointing at a route that calls `revalidateTag()` with the tags you passed to `sanityFetch`.

#### Resend + react-email

1. Sign up at [resend.com](https://resend.com) and verify a sending domain under **Domains**.
2. Create an API key under **API Keys** → set `RESEND_API_KEY`.
3. Set `RESEND_FROM_EMAIL` to an address on your verified domain.
4. Edit `src/emails/ContactEmail.tsx` to customize the template. Preview it locally with `npx react-email dev` if you add the `react-email` CLI dev script.
5. POST to `/api/send` with `{ name, email, message }` to test.

#### Google Analytics

1. Create a GA4 property at [analytics.google.com](https://analytics.google.com).
2. **Admin → Data streams** → your web stream → copy the **Measurement ID** (starts with `G-`).
3. Set `NEXT_PUBLIC_GA_MEASUREMENT_ID`. The `<GoogleAnalytics />` component from `@next/third-parties/google` loads the script with `next/script`'s `afterInteractive` strategy so it never blocks LCP/TTI.

#### Lemon Squeezy

1. Create a store at [lemonsqueezy.com](https://www.lemonsqueezy.com/).
2. **Settings → API** → generate an API key → `LEMONSQUEEZY_API_KEY`.
3. Copy your store ID from **Settings → Stores** → `LEMONSQUEEZY_STORE_ID`.
4. **Settings → Webhooks** → add an endpoint pointing to `/api/payments/lemonsqueezy/webhook`, subscribe to the events you need (`order_created`, `subscription_*`), and set the signing secret as `LEMONSQUEEZY_WEBHOOK_SECRET`.
5. Call `POST /api/payments/lemonsqueezy/checkout` with `{ variantId, email?, redirectUrl? }` to generate a checkout URL.

#### Dodo Payments

1. Create an account at [dodopayments.com](https://dodopayments.com) — use **test mode** while integrating.
2. **Developer → API Keys** → `DODO_PAYMENTS_API_KEY`.
3. **Developer → Webhooks** → add an endpoint pointing to `/api/payments/dodo/webhook` → copy the signing key into `DODO_PAYMENTS_WEBHOOK_SECRET`.
4. Leave `DODO_PAYMENTS_ENVIRONMENT=test_mode` until you're ready for production, then switch to `live_mode`.
5. Call `POST /api/payments/dodo/checkout` with `{ productId, quantity?, customerEmail?, returnUrl? }` to generate a checkout session.

Both payment integrations are intentionally kept side by side under
`src/lib/payments/` and `src/app/api/payments/` so you can trial both
providers and delete the loser once you've decided.

### 3. Run the dev server

```bash
npm run dev
```

## Type safety & code quality

- `tsconfig.json` runs in `strict` mode with `noUncheckedIndexedAccess`,
  `noImplicitOverride`, and `forceConsistentCasingInFileNames`.
- `eslint.config.mjs` turns on `@typescript-eslint/no-explicit-any` as an
  **error** — the build fails if `any` sneaks in.
- Every external data boundary (Firestore documents, Sanity query results,
  API route bodies, webhook payloads) is parsed through a Zod schema before
  it enters application code, so a malformed upstream response fails loudly
  instead of propagating as untyped data.

## Scripts

```bash
npm run dev      # start dev server
npm run build    # production build
npm run start    # start production server
npm run lint     # eslint
```
