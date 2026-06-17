export const DocumentosAutenticidade = {
  ORIGINAL: 1,
  DUPLICADO: 2,
} as const;

export type DocumentosAutenticidade = (typeof DocumentosAutenticidade)[keyof typeof DocumentosAutenticidade];
