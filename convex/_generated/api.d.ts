/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as ai from "../ai.js";
import type * as crons from "../crons.js";
import type * as hn from "../hn.js";
import type * as lib_contentHash from "../lib/contentHash.js";
import type * as mutations_alerts from "../mutations/alerts.js";
import type * as mutations_cursors from "../mutations/cursors.js";
import type * as mutations_posts from "../mutations/posts.js";
import type * as poll from "../poll.js";
import type * as queries_alerts from "../queries/alerts.js";
import type * as queries_cursors from "../queries/cursors.js";
import type * as queries_posts from "../queries/posts.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  ai: typeof ai;
  crons: typeof crons;
  hn: typeof hn;
  "lib/contentHash": typeof lib_contentHash;
  "mutations/alerts": typeof mutations_alerts;
  "mutations/cursors": typeof mutations_cursors;
  "mutations/posts": typeof mutations_posts;
  poll: typeof poll;
  "queries/alerts": typeof queries_alerts;
  "queries/cursors": typeof queries_cursors;
  "queries/posts": typeof queries_posts;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
