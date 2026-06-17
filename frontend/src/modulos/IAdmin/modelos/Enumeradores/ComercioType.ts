export const ComercioType = {
  NDEFINIDO: 1,
  PRESTAÇÃOSERVICO: 2,
  COMERCIOGERAL: 3,
  COMERCIOGERAL_ARMAZEM: 4,
  PRESTAÇÃO_SERVICO_BANCA: 5,
} as const;

export type ComercioType = (typeof ComercioType)[keyof typeof ComercioType];
