import { internalAction } from "./_generated/server";
import { v } from "convex/values";

/**
 * Cron entrypoint for source polling. Actions call external APIs; they persist
 * data by invoking mutations (see mutations/posts.ts). This stub logs only so
 * crons deploy without missing implementations.
 */
export const scheduled = internalAction({
  args: {
    sourceKey: v.string(),
    label: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    console.log("[poll] scheduled", args);
  },
});
