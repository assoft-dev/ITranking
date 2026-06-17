export const UsuariosRetorno = {
  Valido: 1,
  Invalido: 2,
  Desativado: 3,
  Initial: 4,
  PrimeiraVez: 5,
  Permissoes_Invalida: 6,
  Agrupamento_Invalida: 7,
  Desativado_Temp: 8,
  Excluido: 9,
} as const;

export type UsuariosRetorno = (typeof UsuariosRetorno)[keyof typeof UsuariosRetorno];
