export const ImpostosType = {
  IVA: 1,
  IRSS: 2,
} as const;

export type ImpostosType = (typeof ImpostosType)[keyof typeof ImpostosType];
