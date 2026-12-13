import { mockSource } from "./sources/mock";
import type { DvoaSource } from "./types";

const source: DvoaSource = mockSource;

export const loadDvoa = (season: number, week: number) =>
  source.fetchRatings(season, week);
