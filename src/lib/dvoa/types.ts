export type TeamDvoa = ReadonlyMap<string, number>;

export type DvoaSnapshot = {
  /** Ratings in percent, keyed by the team IDs in src/teams.ts. */
  ratings: TeamDvoa;
  throughWeek?: number;
};

export type DvoaSource = {
  fetchRatings: (season: number, week: number) => Promise<DvoaSnapshot>;
};
