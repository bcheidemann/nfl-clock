import { SPORTS_BLAZE_API_KEY } from "astro:env/server";
import { z } from "astro/zod";
import type { ScheduleSource } from "../types";

const responseSchema = z.object({
  games: z.array(
    z.object({
      season: z.object({ year: z.number().int(), type: z.string(), week: z.number().int() }),
      teams: z.object({
        away: z.object({ name: z.string() }),
        home: z.object({ name: z.string() }),
      }),
      scores: z.object({
        total: z.object({
          away: z.object({ points: z.number().nullish() }),
          home: z.object({ points: z.number().nullish() }),
        }).nullish(),
      }).nullish(),
      date: z.coerce.date(),
      status: z.string(),
    }),
  ),
});

export const sportsBlazeSource: ScheduleSource = {
  name: "SportsBlaze",
  fetchGames: async () => {
    if (!SPORTS_BLAZE_API_KEY) {
      throw new Error("SPORTS_BLAZE_API_KEY is not set");
    }

    const response = await fetch(
      `https://api.sportsblaze.com/nfl/v1/schedule/season/2025.json?key=${SPORTS_BLAZE_API_KEY}`,
    );

    if (!response.ok) {
      throw new Error(
        `[${response.status}] Error fetching schedule from SportsBlaze: ${await response.text().catch(() => null)}`,
      );
    }

    const responseJson = await response.json();
    const schedule = responseSchema.parse(responseJson);

    return schedule.games.map(({ scores, ...game }, index) => ({
      ...game,
      id: String(index),
      teams: {
        away: { ...game.teams.away, score: scores?.total?.away.points ?? undefined },
        home: { ...game.teams.home, score: scores?.total?.home.points ?? undefined },
      },
      season: {
        ...game.season,
        week: game.season.type === "Playoffs" ? 18 + game.season.week : game.season.week,
      },
    }));
  },
};
