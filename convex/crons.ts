import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

/**
 * Polling intervals follow REQ-DIS-005 (rate limits + staggering).
 * Convex skips a scheduled run if the previous invocation is still running (dashboard logs).
 * Free/starter tier: keep total concurrent scheduled work reasonable (stagger cron minutes).
 *
 * Reddit: separate cron per monitored subreddit to spread load (AC-DIS-005.2).
 */
crons.cron(
  "poll reddit programming",
  "0,5,10,15,20,25,30,35,40,45,50,55 * * * *",
  internal.poll.scheduled,
  { sourceKey: "reddit:programming", label: "reddit" },
);
crons.cron(
  "poll reddit webdev",
  "2,7,12,17,22,27,32,37,42,47,52,57 * * * *",
  internal.poll.scheduled,
  { sourceKey: "reddit:webdev", label: "reddit" },
);

crons.interval(
  "hn show hn",
  { minutes: 3 },
  internal.hn.pollShowHN,
  {},
);

crons.interval(
  "hn acquisitions",
  { minutes: 10 },
  internal.hn.pollAcquisitions,
  {},
);

crons.interval(
  "poll product hunt",
  { minutes: 30 },
  internal.poll.scheduled,
  { sourceKey: "producthunt", label: "ph" },
);

crons.interval(
  "poll twitter",
  { minutes: 5 },
  internal.poll.scheduled,
  { sourceKey: "twitter", label: "x" },
);

crons.interval(
  "poll marketplace",
  { minutes: 15 },
  internal.poll.scheduled,
  { sourceKey: "marketplace", label: "mna" },
);

crons.hourly(
  "poll app stores",
  { minuteUTC: 12 },
  internal.poll.scheduled,
  { sourceKey: "appstore", label: "stores" },
);

/** Tier-1 / batch AI processing — AC-DIS-005.4 (e.g. every 5 minutes). */
crons.cron(
  "ai batch processing",
  "1,6,11,16,21,26,31,36,41,46,51,56 * * * *",
  internal.ai.batchProcess,
  {},
);

export default crons;
