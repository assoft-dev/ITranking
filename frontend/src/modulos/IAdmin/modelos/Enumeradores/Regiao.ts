export const Regiao = {
  ANGOLA: 1,
  CABO_VERDE: 2,
  GUINE_BISSAU: 3,
  MOZAMBIQUE: 4,
  SAO_TOME_PRINCIPE: 5,
  TIMOR_LESTE: 6,
  PORTUGAL: 7,
  USA: 8,
} as const;

export type Regiao = (typeof Regiao)[keyof typeof Regiao];
