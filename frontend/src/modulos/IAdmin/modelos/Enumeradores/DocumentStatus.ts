export const DocumentStatus = {
  N: 1,
  S: 2,
  A: 3,
  R: 4,
  C: 5,
} as const;

export type DocumentStatus = (typeof DocumentStatus)[keyof typeof DocumentStatus];
