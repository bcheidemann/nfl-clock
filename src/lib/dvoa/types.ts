export type TeamDvoa = ReadonlyMap<string, number>;

export type DvoaSource = {
  /** Ratings in percent, keyed by the team IDs in src/teams.ts. */
  fetchRatings: (season: number, week: number) => Promise<TeamDvoa>;
};
