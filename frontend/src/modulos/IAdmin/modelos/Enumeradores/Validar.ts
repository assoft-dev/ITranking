export const Validar = {
  Processamento: 1,
  Validado: 2,
  Invalidado: 3,
} as const;

export type Validar = (typeof Validar)[keyof typeof Validar];
