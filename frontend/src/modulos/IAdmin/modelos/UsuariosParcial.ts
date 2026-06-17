import type { UsuariosState } from "./Enumeradores/UsuariosState";

export interface UsuariosParcial {
    UsuariosID?: number;
    FirstName: string;
    LastName?: string | null;
    Senha?: string | null;
  
    //Unico
    Email: string;
    Data: Date;
    Estado: UsuariosState;
    ImagemURL?: string | null;
    GruposID: number;
    GruposDescricao: string;
  
    //Unico
    NIF?: string | null;
  }