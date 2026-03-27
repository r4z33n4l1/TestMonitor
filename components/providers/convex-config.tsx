"use client";

import { createContext, useContext, type ReactNode } from "react";

const ConvexConfiguredContext = createContext<boolean>(false);

export function ConvexConfiguredProvider({
  value,
  children,
}: {
  value: boolean;
  children: ReactNode;
}) {
  return (
    <ConvexConfiguredContext.Provider value={value}>
      {children}
    </ConvexConfiguredContext.Provider>
  );
}

export function useConvexConfigured(): boolean {
  return useContext(ConvexConfiguredContext);
}
