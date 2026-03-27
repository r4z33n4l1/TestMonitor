import { internalQuery } from "../_generated/server";
import { v } from "convex/values";

export const getBySourceKey = internalQuery({
  args: { sourceKey: v.string() },
  handler: async (ctx, { sourceKey }) => {
    return await ctx.db
      .query("sourceCursors")
      .withIndex("by_sourceKey", (q) => q.eq("sourceKey", sourceKey))
      .first();
  },
});
