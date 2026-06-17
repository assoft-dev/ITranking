export const BancoNatureza = {
  CORRENTE: 1,
  POUPANCA: 2,
  DESPESAS: 3,
  INVESTIMENTO: 4,
} as const;

export type BancoNatureza = (typeof BancoNatureza)[keyof typeof BancoNatureza];
