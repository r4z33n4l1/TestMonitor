"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { type ReactNode, useMemo } from "react";
import { ConvexConfiguredProvider } from "./convex-config";

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) return null;
    return new ConvexReactClient(url);
  }, []);

  if (!client) {
    return (
      <ConvexConfiguredProvider value={false}>{children}</ConvexConfiguredProvider>
    );
  }

  return (
    <ConvexConfiguredProvider value={true}>
      <ConvexProvider client={client}>{children}</ConvexProvider>
    </ConvexConfiguredProvider>
  );
}
