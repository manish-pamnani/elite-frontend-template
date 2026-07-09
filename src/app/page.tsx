import { cn } from "@/lib/utils/cn";

const integrations = [
  { name: "Firebase Auth + Firestore", status: "src/lib/firebase" },
  { name: "Sanity CMS", status: "src/lib/sanity" },
  { name: "Resend + react-email", status: "src/app/api/send" },
  { name: "Google Analytics", status: "@next/third-parties/google" },
  { name: "Lemon Squeezy", status: "src/app/api/payments/lemonsqueezy" },
  { name: "Dodo Payments", status: "src/app/api/payments/dodo" },
];

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto w-full max-w-2xl px-8 py-24">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Elite Frontend Template
        </h1>
        <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
          Next.js 15 · App Router · TypeScript strict mode · Zustand ·
          Tailwind CSS
        </p>

        <ul className="mt-10 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {integrations.map((integration) => (
            <li
              key={integration.name}
              className={cn(
                "flex items-center justify-between px-4 py-3 text-sm",
                "text-zinc-800 dark:text-zinc-200",
              )}
            >
              <span className="font-medium">{integration.name}</span>
              <code className="text-xs text-zinc-500 dark:text-zinc-500">
                {integration.status}
              </code>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm text-zinc-500">
          See README.md for the full setup guide and API key checklist.
        </p>
      </main>
    </div>
  );
}
