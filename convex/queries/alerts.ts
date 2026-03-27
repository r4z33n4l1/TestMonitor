import { query } from "../_generated/server";

export const listUnread = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("alerts")
      .withIndex("by_read_createdAt", (q) => q.eq("read", false))
      .order("desc")
      .take(100);
  },
});
