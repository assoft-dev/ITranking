export const UnidadeMedida = {
  KG: 1,
  ML: 2,
  NONE: 3,
  UN: 4,
  N: 5,
  CX: 6,
  LT: 7,
  SC: 8,
} as const;

export type UnidadeMedida = (typeof UnidadeMedida)[keyof typeof UnidadeMedida];
