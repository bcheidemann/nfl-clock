import { teams } from "../../../teams";
import type { DvoaSource } from "../types";

export const mockSource: DvoaSource = {
  fetchRatings: async (season, week) => ({
    ratings: new Map(
      teams.map((team, index) => [
        team.id,
        (((season * 13 + week * 19 + index * 137) % 801) - 400) / 10,
      ]),
    ),
  }),
};
