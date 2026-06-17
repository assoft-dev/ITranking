export const Cor = {
  AZUL: 1,
  VERDE: 2,
  BRANCO: 3,
  VERMELHO: 4,
  AMARELO: 5,
} as const;

export type Cor = (typeof Cor)[keyof typeof Cor];
