import type { DvoaSource } from "../types";

export const noneSource: DvoaSource = {
  fetchRatings: async () => ({
    ratings: new Map(),
  }),
};
