import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Index purposes:
 * - by_source_externalId: dedupe lookups before insert (source + externalId)
 * - by_publishedAt: global chronological feeds, recent-first
 * - by_source_publishedAt: per-source feeds sorted by publish time
 * - by_analysisStatus: batch AI processing (pending / failed retry queues)
 * - by_status_and_score: tier-2 analysis routing (status + relevanceScore)
 */
export default defineSchema({
  posts: defineTable({
    source: v.string(),
    externalId: v.string(),
    contentHash: v.string(),
    title: v.string(),
    body: v.optional(v.string()),
    url: v.optional(v.string()),
    author: v.optional(v.string()),
    score: v.number(),
    commentCount: v.number(),
    publishedAt: v.number(),
    fetchedAt: v.number(),
    analysisStatus: v.union(
      v.literal("pending"),
      v.literal("analyzing"),
      v.literal("analyzed"),
      v.literal("failed"),
    ),
    relevanceScore: v.optional(v.number()),
    sentiment: v.optional(v.string()),
    categories: v.optional(v.array(v.string())),
    aiSummary: v.optional(v.string()),
    analysisModel: v.optional(v.string()),
    analyzedAt: v.optional(v.number()),
    sourceMetadata: v.optional(v.any()),
  })
    .index("by_source_externalId", ["source", "externalId"])
    .index("by_publishedAt", ["publishedAt"])
    .index("by_source_publishedAt", ["source", "publishedAt"])
    .index("by_analysisStatus", ["analysisStatus"])
    .index("by_status_and_score", ["analysisStatus", "relevanceScore"]),

  /**
   * One row per logical source stream (e.g. reddit, or reddit:programming).
   * Query by sourceKey when polling; update cursor after a successful batch write.
   */
  sourceCursors: defineTable({
    source: v.string(),
    sourceKey: v.string(),
    cursor: v.optional(v.string()),
    lastItemTimestamp: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_sourceKey", ["sourceKey"])
    .index("by_source", ["source"]),

  alerts: defineTable({
    postId: v.id("posts"),
    alertType: v.string(),
    message: v.string(),
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_read_createdAt", ["read", "createdAt"])
    .index("by_postId", ["postId"]),

  /** Basic user rows; auth wiring deferred (Convex Auth / etc.). */
  users: defineTable({
    externalAuthId: v.optional(v.string()),
    displayName: v.optional(v.string()),
    email: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_externalAuthId", ["externalAuthId"]),
});
