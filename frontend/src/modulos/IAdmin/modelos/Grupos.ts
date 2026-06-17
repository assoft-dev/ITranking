import type { Permissoes } from "./Permissoes";
import type { Usuarios } from "./Usuarios";

export interface Grupos {
  GruposID?: number;
  Descricao?: string | null;
  Comentario?: string | null;
  Detalhes?: string | null;
  PermissionID: number;

  Permissoes?: Permissoes | null;
  Usuarios?: Usuarios[];
}
 