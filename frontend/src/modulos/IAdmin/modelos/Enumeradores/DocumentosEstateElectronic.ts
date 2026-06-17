export const DocumentosEstateElectronic = {
  Emitido: 1,
  Comunicado: 2,
  Validado: 3,
  Rejeitado: 4,
  TimeOut: 5,
  PendenteStatus: 6,
} as const;

export type DocumentosEstateElectronic =
  (typeof DocumentosEstateElectronic)[keyof typeof DocumentosEstateElectronic];
