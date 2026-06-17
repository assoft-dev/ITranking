export const Anos = {
  Ano2019: 1,
  Ano2020: 2,
  Ano2021: 3,
  Ano2022: 4,
  Ano2023: 5,
  Ano2024: 6,
  Ano2025: 7,
  Ano2026: 8,
  Ano2027: 9,
  Ano2028: 10,
  Ano2029: 11,
  Ano2030: 12,
  Ano2031: 13,
  Ano2032: 14,
  Ano2033: 15,
  Ano2034: 16,
  Ano2035: 17,
} as const;

export type Anos = (typeof Anos)[keyof typeof Anos];
