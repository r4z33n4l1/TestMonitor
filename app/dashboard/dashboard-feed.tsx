"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConvexConfigured } from "@/components/providers/convex-config";

function ConvexMissingBanner() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Feed</h1>
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
        <p className="font-medium">Convex URL not configured</p>
        <p className="mt-2 text-amber-900/90 dark:text-amber-200/90">
          Add your deployment URL to{" "}
          <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/80">
            .env.local
          </code>{" "}
          and restart the dev server:
        </p>
        <pre className="mt-3 overflow-x-auto rounded-md bg-white/80 p-3 text-xs text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          {`NEXT_PUBLIC_CONVEX_URL=https://YOUR-DEPLOYMENT.convex.cloud`}
        </pre>
        <p className="mt-3 text-amber-900/80 dark:text-amber-200/80">
          Run{" "}
          <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/80">
            npx convex dev
          </code>{" "}
          once — it prints the URL — or copy it from the Convex dashboard.
        </p>
      </div>
    </div>
  );
}

function DashboardFeedWithQuery() {
  const posts = useQuery(api.queries.posts.listRecent);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Feed</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Subscribes to{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">
            queries.posts.listRecent
          </code>
        </p>
      </div>
      <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        {posts === undefined ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : posts.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No posts yet. Ingestion cron jobs will populate this table.
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {posts.slice(0, 10).map((p) => (
              <li
                key={p._id}
                className="border-b border-zinc-100 pb-2 last:border-0 dark:border-zinc-800"
              >
                <span className="font-medium">{p.title}</span>
                <span className="ml-2 text-zinc-400">· {p.source}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function DashboardFeed() {
  const configured = useConvexConfigured();
  if (!configured) {
    return <ConvexMissingBanner />;
  }
  return <DashboardFeedWithQuery />;
}
