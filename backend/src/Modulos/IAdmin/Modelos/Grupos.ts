import type { Permissoes } from "./Permissoes.js";
import type { Usuarios } from "./Usuarios.js";

export interface Grupos {
  GruposID?: number;
  Descricao?: string | null;
  Comentario?: string | null;
  Detalhes?: string | null;
  PermissionID: number;

  Permissoes?: Permissoes | null;
  Usuarios?: Usuarios[];
}
