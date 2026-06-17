export interface JwtPayload {
  UsuariosID: number;
  FirstName: string;
  LastName: string;
  Email: string;
  GruposID: number;
  NIF: string;
  databaseNif: string;
  ImagemURL?: string | null;
  GruposDescricao?: string | null;
  /** Acesso à consola administrativa (`/admin`). */
  userMaster?: boolean;
}