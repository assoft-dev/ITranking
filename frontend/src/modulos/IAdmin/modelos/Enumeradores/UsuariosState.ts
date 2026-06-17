export const UsuariosState = {
  CANCELADO: 1,
  ACTIVO: 2,
  PREACTIVE: 3,
  EXCLUIDO: 4,
} as const;

export type UsuariosState = (typeof UsuariosState)[keyof typeof UsuariosState];
