export const ProdutoStockOperacao = {
  Entrada: 1,
  Saida: 2,
  Ajuste: 3,
} as const;

export type ProdutoStockOperacao =
  (typeof ProdutoStockOperacao)[keyof typeof ProdutoStockOperacao];
