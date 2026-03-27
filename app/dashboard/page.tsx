"use client";

import dynamic from "next/dynamic";

const DashboardFeed = dynamic(() => import("./dashboard-feed"), {
  ssr: false,
  loading: () => (
    <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading dashboard…</p>
  ),
});

export default function DashboardPage() {
  return <DashboardFeed />;
}
