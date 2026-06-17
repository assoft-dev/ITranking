export const Bancos = {
  BPC: 1,
  BCI: 2,
  BAI: 3,
  ATLANTICO: 4,
  YETU: 5,
  BNI: 6,
  KEVE: 7,
  BIR: 8,
  BFA: 9,
  SOL: 10,
};

export type Bancos = (typeof Bancos)[keyof typeof Bancos];
