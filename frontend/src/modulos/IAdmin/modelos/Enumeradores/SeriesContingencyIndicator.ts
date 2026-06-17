export const SeriesContingencyIndicator = {
  N: 1,
  C: 2,
} as const;

export type SeriesContingencyIndicator =
  (typeof SeriesContingencyIndicator)[keyof typeof SeriesContingencyIndicator];
