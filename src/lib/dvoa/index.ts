import { DVOA_SOURCE } from "astro:env/server";
import { ftnSource } from "./sources/ftn";
import { mockSource } from "./sources/mock";
import { noneSource } from "./sources/none";
import type { DvoaSource } from "./types";

const sources = { ftn: ftnSource, mock: mockSource, none: noneSource } satisfies Record<string, DvoaSource>;

export const loadDvoa = async (season: number, week: number) => {
  const source: DvoaSource = sources[DVOA_SOURCE];
  return { ...(await source.fetchRatings(season, week)), source: DVOA_SOURCE };
};
