import { internalMutation } from "../_generated/server";
import { v } from "convex/values";

export const create = internalMutation({
  args: {
    postId: v.id("posts"),
    alertType: v.string(),
    message: v.string(),
    read: v.boolean(),
    createdAt: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("alerts", args);
  },
});
