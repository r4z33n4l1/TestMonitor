import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24">
      <div className="max-w-lg text-center space-y-2">
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          Convex + Next.js
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Market intelligence dashboard
        </h1>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Reactive feed backed by Convex. Open the dashboard to subscribe to live
          queries.
        </p>
      </div>
      <Button asChild>
        <Link href="/dashboard">Go to dashboard</Link>
      </Button>
    </div>
  );
}
