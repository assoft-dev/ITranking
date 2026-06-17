/** Estado da licença (`lic_Licencas.Estado` — DbCreateDatabase1.sql). */
export const LicencaEstado = {
  ACTIVO: "ACTIVO",
  EXPIRANDO: "EXPIRANDO",
  EXPIRADO: "EXPIRADO",
  CANCELADO: "CANCELADO",
} as const;

export type LicencaEstado = (typeof LicencaEstado)[keyof typeof LicencaEstado];
