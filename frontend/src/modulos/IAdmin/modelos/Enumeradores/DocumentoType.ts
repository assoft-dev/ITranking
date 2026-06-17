export const DocumentoType = {
  FA: 1,
  FT: 2,
  FR: 3,
  FG: 4,
  RC: 5,
  NC: 6,
  ND: 7,
  PP: 8,
  OC: 9,
  RG: 10,
} as const;

export type DocumentoType = (typeof DocumentoType)[keyof typeof DocumentoType];
