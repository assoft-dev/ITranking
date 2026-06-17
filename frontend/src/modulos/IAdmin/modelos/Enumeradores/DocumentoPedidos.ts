export const DocumentoPedidos = {
  FEITO: 1,
  ENTREGUE: 2,
  RECUSADO: 3,
} as const;

export type DocumentoPedidos = (typeof DocumentoPedidos)[keyof typeof DocumentoPedidos];
