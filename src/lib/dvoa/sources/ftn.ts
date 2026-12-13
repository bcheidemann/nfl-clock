import { z } from "astro/zod";
import type { DvoaSource } from "../types";

const rankingsUrl = "https://fantasydata.ftnfantasy.com/api/ftn/dvoa/rankings";
const cacheDuration = 5 * 60 * 1000;

const rankingSchema = z.object({
  team: z.string(),
  week: z.number().int(),
  total_dvoa: z.string().regex(/^[+-]?\d+(\.\d+)?%$/),
});

const rankingsSchema = z.record(z.string(), z.record(z.string(), rankingSchema));

const fetchRankings = async () => {
  const response = await fetch(rankingsUrl, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) {
    throw new Error(`FTN DVOA request failed with HTTP ${response.status}`);
  }
  return rankingsSchema.parse(await response.json());
};

let cache: { rankings: ReturnType<typeof fetchRankings>; expiresAt: number } | undefined;

const loadRankings = () => {
  if (cache && cache.expiresAt > Date.now()) {
    return cache.rankings;
  }

  // The response includes all seasons. Share one request across the generated pages.
  const rankings = fetchRankings().catch((error) => {
    if (cache?.rankings === rankings) {
      cache = undefined;
    }
    throw error;
  });
  cache = { rankings, expiresAt: Date.now() + cacheDuration };
  return rankings;
};

export const ftnSource: DvoaSource = {
  fetchRatings: async (season) => {
    const rankings = await loadRankings();
    const rows = Object.values(rankings[season] ?? {});
    return {
      ratings: new Map(rows.map(({ team, total_dvoa }) => [team, Number.parseFloat(total_dvoa)])),
      throughWeek: rows[0]?.week,
    };
  },
};
