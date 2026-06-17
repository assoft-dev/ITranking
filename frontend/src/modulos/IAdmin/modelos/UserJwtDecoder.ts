
export interface UserJwtDecoder {
    UsuariosID: number;
    FirstName: string;
    LastName: string;
    Email: string;
    GruposID: number;
    NIF: string;
    databaseNif: string;
    ImagemURL?: string | null;
    GruposDescricao?: string | null;
    /** Acesso à área `/admin` (master). */
    userMaster?: boolean;
  }