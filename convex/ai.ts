import { internalAction } from "./_generated/server";
import { v } from "convex/values";

/** Placeholder for batch AI tier-1 / tier-2 jobs (cron-triggered). */
export const batchProcess = internalAction({
  args: {},
  handler: async () => {
    console.log("[ai] batch stub — wire to Anthropic in later work orders");
  },
});
