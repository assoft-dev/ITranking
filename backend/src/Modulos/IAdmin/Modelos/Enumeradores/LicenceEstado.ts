export const LicenceEstado = {
  CANCELADO: "CANCELADO",
  ACTVO: "ACTVO",
} as const;

export type LicenceEstado = (typeof LicenceEstado)[keyof typeof LicenceEstado];
