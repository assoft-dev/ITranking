export const ItemType = {
  Produto: 1,
  PretacaoServico: 2,
} as const;

export type ItemType = (typeof ItemType)[keyof typeof ItemType];
