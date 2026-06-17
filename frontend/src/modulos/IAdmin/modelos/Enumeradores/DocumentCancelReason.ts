export const DocumentCancelReason = {
  I: 1,
  N: 2,
} as const;

export type DocumentCancelReason = (typeof DocumentCancelReason)[keyof typeof DocumentCancelReason];
