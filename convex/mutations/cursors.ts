import { internalMutation } from "../_generated/server";
import { v } from "convex/values";

const cursorFields = {
  source: v.string(),
  sourceKey: v.string(),
  cursor: v.optional(v.string()),
  lastItemTimestamp: v.optional(v.number()),
  updatedAt: v.number(),
};

export const upsert = internalMutation({
  args: cursorFields,
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("sourceCursors")
      .withIndex("by_sourceKey", (q) => q.eq("sourceKey", args.sourceKey))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        cursor: args.cursor,
        lastItemTimestamp: args.lastItemTimestamp,
        updatedAt: args.updatedAt,
      });
      return existing._id;
    }
    return await ctx.db.insert("sourceCursors", args);
  },
});
