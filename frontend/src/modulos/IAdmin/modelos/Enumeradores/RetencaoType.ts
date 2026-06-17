export const RetencaoType = {
  SEMSUJEICAO: 1,
  IRT: 2,
  II: 3,
  IS: 4,
  IVA: 5,
  IP: 6,
  IAC: 7,
  IRPC: 8,
} as const;

export type RetencaoType = (typeof RetencaoType)[keyof typeof RetencaoType];
