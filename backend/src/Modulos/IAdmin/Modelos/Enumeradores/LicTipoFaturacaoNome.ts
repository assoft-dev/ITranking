export const LicTipoFaturacaoNome = {
  MENSAL: "MENSAL",
  TRIMESTRAL: "TRIMESTRAL",
  ANUAL: "ANUAL",
} as const;

export type LicTipoFaturacaoNome = (typeof LicTipoFaturacaoNome)[keyof typeof LicTipoFaturacaoNome];
