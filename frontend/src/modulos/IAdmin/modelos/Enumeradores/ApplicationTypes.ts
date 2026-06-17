export const ApplicationTypes = {
  POS: 1,
  ERP: 2,
} as const;

export type ApplicationTypes = (typeof ApplicationTypes)[keyof typeof ApplicationTypes];
