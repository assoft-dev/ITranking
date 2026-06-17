export const EstadoCaixa = {
  Aberto: 1,
  Fechado: 2,
} as const;

export type EstadoCaixa = (typeof EstadoCaixa)[keyof typeof EstadoCaixa];
