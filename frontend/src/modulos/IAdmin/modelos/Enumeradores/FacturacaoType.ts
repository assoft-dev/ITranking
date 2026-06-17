export const FacturacaoType = {
  SAFT_AO: 1,
  FATURACAO_ELETRONICA: 2,
} as const;

export type FacturacaoType = (typeof FacturacaoType)[keyof typeof FacturacaoType];

/** Valores legados persistidos na BD antes da renomeação. */
export const FacturacaoTypeLegacyFromDb: Record<string, FacturacaoType> = {
  Facturacao: FacturacaoType.SAFT_AO,
  FacturacaoElectronica: FacturacaoType.FATURACAO_ELETRONICA,
  SIMPLES: FacturacaoType.SAFT_AO,
  AVANCADO: FacturacaoType.FATURACAO_ELETRONICA,
  SAFT_E_FATURACAO_ELETRONICA: FacturacaoType.FATURACAO_ELETRONICA,
};

export function usaSAFT(t: FacturacaoType): boolean {
  return t === FacturacaoType.SAFT_AO;
}

export function usaFaturacaoEletronica(t: FacturacaoType): boolean {
  return t === FacturacaoType.FATURACAO_ELETRONICA;
}
