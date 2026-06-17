export const AGTEstado = {
  ws_hml_: 1,
  ws_prod_: 2,
} as const;

export type AGTEstado = (typeof AGTEstado)[keyof typeof AGTEstado];
