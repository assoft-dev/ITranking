export const Regimes = {
  EXCLUSAO: 1,
  SIMPLIFICADO: 2,
  GERAL: 3,
  CAIXA: 4,
  INDEFINIDO: 5,
} as const;

export type Regimes = (typeof Regimes)[keyof typeof Regimes];
