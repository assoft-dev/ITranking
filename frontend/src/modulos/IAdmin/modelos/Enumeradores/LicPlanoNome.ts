export const LicPlanoNome = {
  BASICO: "BASICO",
  PRO: "PRO",
  ENTERPRISE: "ENTERPRISE",
} as const;

export type LicPlanoNome = (typeof LicPlanoNome)[keyof typeof LicPlanoNome];
