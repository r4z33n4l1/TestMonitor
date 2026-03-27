import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

type AlgoliaHit = {
  objectID: string;
  title: string;
  story_text?: string | null;
  url?: string | null;
  author?: string | null;
  points?: number;
  num_comments?: number;
  created_at_i: number;
  _tags?: string[];
};

type AlgoliaResponse = { hits: AlgoliaHit[] };

const HN_SOURCE = "hn";

/** Algolia public API — no API key. Cron: every 3 minutes. */
export const pollShowHN = internalAction({
  args: {},
  handler: async (ctx) => {
    const sourceKey = "hn:show_hn";
    try {
      const cursor = await ctx.runQuery(internal.queries.cursors.getBySourceKey, {
        sourceKey,
      });
      const lastTsSeconds =
        cursor?.lastItemTimestamp != null
          ? Math.floor(cursor.lastItemTimestamp / 1000)
          : Math.floor(Date.now() / 1000) - 86400;

      const url = `https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=created_at_i%3E${lastTsSeconds}&hitsPerPage=100`;
      const response = await fetch(url);
      if (response.status === 429) {
        console.warn("[hn] Show HN rate limited (429), skipping cycle");
        return;
      }
      if (!response.ok) {
        console.error(`[hn] Show HN API error: ${response.status}`);
        return;
      }

      const data = (await response.json()) as AlgoliaResponse;
      if (!data.hits?.length) {
        console.log("[hn] No new Show HN posts");
        return;
      }

      const posts = data.hits.map((hit) => ({
        source: HN_SOURCE,
        externalId: hit.objectID,
        title: hit.title,
        body: hit.story_text?.trim() ? hit.story_text : undefined,
        url: hit.url?.trim() ? hit.url : undefined,
        author: hit.author?.trim() ? hit.author : undefined,
        score: hit.points ?? 0,
        commentCount: hit.num_comments ?? 0,
        publishedAt: hit.created_at_i * 1000,
        sourceMetadata: { tags: hit._tags },
      }));

      const maxTs = Math.max(...data.hits.map((h) => h.created_at_i)) * 1000;

      await ctx.runMutation(internal.mutations.posts.storePosts, {
        posts,
        source: HN_SOURCE,
        sourceKey,
        lastItemTimestamp: maxTs,
      });
    } catch (e) {
      console.error("[hn] pollShowHN failed", e);
    }
  },
});

/** Keyword searches merged and deduped. Cron: every 10 minutes. */
export const pollAcquisitions = internalAction({
  args: {},
  handler: async (ctx) => {
    const sourceKey = "hn:acquisitions";
    try {
      const cursor = await ctx.runQuery(internal.queries.cursors.getBySourceKey, {
        sourceKey,
      });
      const lastTsSeconds =
        cursor?.lastItemTimestamp != null
          ? Math.floor(cursor.lastItemTimestamp / 1000)
          : Math.floor(Date.now() / 1000) - 604800;

      const queries = [
        "acquired",
        "acquisition",
        "sold my app",
        "sold my SaaS",
        "exit story",
      ];
      const seen = new Set<string>();
      const allHits: AlgoliaHit[] = [];

      for (const q of queries) {
        const url = `https://hn.algolia.com/api/v1/search_by_date?query=${encodeURIComponent(q)}&tags=story&numericFilters=created_at_i%3E${lastTsSeconds}&hitsPerPage=100`;
        const response = await fetch(url);
        if (response.status === 429) {
          console.warn(`[hn] acquisitions query "${q}" rate limited (429)`);
          continue;
        }
        if (!response.ok) {
          console.warn(`[hn] acquisitions query "${q}" failed: ${response.status}`);
          continue;
        }
        const data = (await response.json()) as AlgoliaResponse;
        for (const hit of data.hits ?? []) {
          if (!seen.has(hit.objectID)) {
            seen.add(hit.objectID);
            allHits.push(hit);
          }
        }
      }

      if (!allHits.length) {
        console.log("[hn] No new acquisition stories");
        return;
      }

      const posts = allHits.map((hit) => ({
        source: HN_SOURCE,
        externalId: hit.objectID,
        title: hit.title,
        body: hit.story_text?.trim() ? hit.story_text : undefined,
        url: hit.url?.trim() ? hit.url : undefined,
        author: hit.author?.trim() ? hit.author : undefined,
        score: hit.points ?? 0,
        commentCount: hit.num_comments ?? 0,
        publishedAt: hit.created_at_i * 1000,
        sourceMetadata: { tags: hit._tags, queryMatch: "acquisition" },
      }));

      const maxTs = Math.max(...allHits.map((h) => h.created_at_i)) * 1000;

      await ctx.runMutation(internal.mutations.posts.storePosts, {
        posts,
        source: HN_SOURCE,
        sourceKey,
        lastItemTimestamp: maxTs,
      });
    } catch (e) {
      console.error("[hn] pollAcquisitions failed", e);
    }
  },
});
