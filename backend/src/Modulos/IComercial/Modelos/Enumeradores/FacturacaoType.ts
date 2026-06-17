export enum FacturacaoType {
  SAFT_AO = 1,
  FATURACAO_ELETRONICA = 2,
}

const FACTURACAO_FROM_DB: Record<string, FacturacaoType> = {
  SAFT_AO: FacturacaoType.SAFT_AO,
  FATURACAO_ELETRONICA: FacturacaoType.FATURACAO_ELETRONICA,
  SAFT_E_FATURACAO_ELETRONICA: FacturacaoType.FATURACAO_ELETRONICA,
  Facturacao: FacturacaoType.SAFT_AO,
  FacturacaoElectronica: FacturacaoType.FATURACAO_ELETRONICA,
  SIMPLES: FacturacaoType.SAFT_AO,
  AVANCADO: FacturacaoType.FATURACAO_ELETRONICA,
};

export type ModoFiscalLabel = "SAFT_AO" | "FATURACAO_ELETRONICA";

export function facturacaoTypeLabel(v: unknown): ModoFiscalLabel {
  return FacturacaoType[parseFacturacaoType(v)] as ModoFiscalLabel;
}

export function usaSAFT(v: unknown): boolean {
  return parseFacturacaoType(v) === FacturacaoType.SAFT_AO;
}

export function usaFaturacaoEletronica(v: unknown): boolean {
  return parseFacturacaoType(v) === FacturacaoType.FATURACAO_ELETRONICA;
}

export function parseFacturacaoType(v: unknown): FacturacaoType {
  if (typeof v === "number" && Number.isFinite(v)) {
    if (v === FacturacaoType.SAFT_AO) return FacturacaoType.SAFT_AO;
    if (v === FacturacaoType.FATURACAO_ELETRONICA || v === 3) {
      return FacturacaoType.FATURACAO_ELETRONICA;
    }
  }
  const s = String(v ?? "").trim();
  if (s in FACTURACAO_FROM_DB) return FACTURACAO_FROM_DB[s]!;
  const n = Number(s);
  if (n === FacturacaoType.SAFT_AO) return FacturacaoType.SAFT_AO;
  if (n === FacturacaoType.FATURACAO_ELETRONICA || n === 3) {
    return FacturacaoType.FATURACAO_ELETRONICA;
  }
  return FacturacaoType.SAFT_AO;
}

export function facturacaoTypeToDbEnum(v: unknown): string {
  return FacturacaoType[parseFacturacaoType(v)] as string;
}
