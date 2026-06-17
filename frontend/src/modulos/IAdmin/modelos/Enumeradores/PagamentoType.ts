export const PagamentoType = {
  CAIXA: 1,
  BANCO: 2,
  POSPAGO: 3,
  DIVIDAS: 4,
} as const;

export type PagamentoType = (typeof PagamentoType)[keyof typeof PagamentoType];
