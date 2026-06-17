export const Moeda = {
  AOA: 1,
  EUR: 2,
  USD: 3,
  GBP: 4,
  CNY: 5,
  JPY: 6,
  CHF: 7,
  CAD: 8,
  AUD: 9,
  ZAR: 10,
  INR: 11,
} as const;

export type Moeda = (typeof Moeda)[keyof typeof Moeda];
