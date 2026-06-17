export const Provincias = {
  MALANJE: 1,
  CABINDA: 2,
  CUBANGO: 3,
  CUANDO: 4,
  BIE: 5,
  HUILA: 6,
  BENGO: 7,
  MOXICO: 8,
  MOXICOLESTE: 9,
  MOXICOOESTE: 10,
  HUAMBO: 11,
  ICOLEBENGO: 12,
  NAMIBE: 13,
  LUANDA: 14,
  K_SUL: 15,
  K_NORTE: 16,
  BENGUELA: 17,
  UIGE: 18,
} as const;

export type Provincias = (typeof Provincias)[keyof typeof Provincias];

// Função para obter o valor da província
export function getProvinciaValue(provincia: keyof typeof Provincias ): Provincias {
  return Provincias[provincia];
}