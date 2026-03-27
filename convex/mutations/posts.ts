import { internalMutation } from "../_generated/server";
import { v } from "convex/values";
import { computeContentHash, normalizeOptionalString } from "../lib/contentHash";

/** Ingestion payloads: hash and timestamps are applied inside the mutation. */
const incomingPost = v.object({
  source: v.string(),
  externalId: v.string(),
  title: v.string(),
  body: v.optional(v.string()),
  url: v.optional(v.string()),
  author: v.optional(v.string()),
  score: v.number(),
  commentCount: v.number(),
  publishedAt: v.number(),
  sourceMetadata: v.optional(v.any()),
});

/**
 * Single entry point for all sources: dedupe, transactional insert, cursor update.
 * REQ-DIS-003, REQ-DIS-004, REQ-DIS-002.4
 */
export const storePosts = internalMutation({
  args: {
    posts: v.array(incomingPost),
    source: v.string(),
    sourceKey: v.string(),
    newCursor: v.optional(v.string()),
    lastItemTimestamp: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let inserted = 0;
    let skipped = 0;

    for (const raw of args.posts) {
      const existing = await ctx.db
        .query("posts")
        .withIndex("by_source_externalId", (q) =>
          q.eq("source", raw.source).eq("externalId", raw.externalId),
        )
        .first();

      if (existing) {
        skipped++;
        continue;
      }

      const body = normalizeOptionalString(raw.body);
      const url = normalizeOptionalString(raw.url);
      const author = normalizeOptionalString(raw.author);
      const title = raw.title.trim();
      const contentHash = await computeContentHash(title, url);

      await ctx.db.insert("posts", {
        source: raw.source,
        externalId: raw.externalId,
        contentHash,
        title,
        body,
        url,
        author,
        score: raw.score,
        commentCount: raw.commentCount,
        publishedAt: raw.publishedAt,
        fetchedAt: Date.now(),
        analysisStatus: "pending",
        sourceMetadata: raw.sourceMetadata,
      });
      inserted++;
    }

    console.log(
      `[storePosts] sourceKey=${args.sourceKey} inserted=${inserted} skipped=${skipped} duplicates`,
    );

    if (args.newCursor !== undefined || args.lastItemTimestamp !== undefined) {
      const now = Date.now();
      const existingCur = await ctx.db
        .query("sourceCursors")
        .withIndex("by_sourceKey", (q) => q.eq("sourceKey", args.sourceKey))
        .first();
      const patch = {
        cursor: args.newCursor,
        lastItemTimestamp: args.lastItemTimestamp,
        updatedAt: now,
      };
      if (existingCur) {
        await ctx.db.patch(existingCur._id, patch);
      } else {
        await ctx.db.insert("sourceCursors", {
          source: args.source,
          sourceKey: args.sourceKey,
          cursor: args.newCursor,
          lastItemTimestamp: args.lastItemTimestamp,
          updatedAt: now,
        });
      }
    }

    return { inserted, skipped };
  },
});
