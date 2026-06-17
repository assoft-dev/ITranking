import type { Usuarios } from "./Usuarios.js";

export interface UsuariosLogs {
  UsuariosLogsID?: number;
  Descricao?: string | null;
  Operacao: string;
  Data: Date;
  Local?: string | null;
  UsuariosID: number;
  Usuarios?: Usuarios;
}
