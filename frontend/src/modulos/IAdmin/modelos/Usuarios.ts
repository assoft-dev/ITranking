import type { LicenceEstado } from "./Enumeradores/LicenceEstado";
import type { UsuariosState } from "./Enumeradores/UsuariosState";
import type { Grupos } from "./Grupos";
import type { UsuariosLogs } from "./UsuariosLogs";

export interface Usuarios {
  UsuariosID?: number;
  FirstName: string;
  LastName?: string | null;
  /** Nome completo calculado a partir de `FirstName` e `LastName`. */
  Senha?: string | null;

  //Unico
  Email: string;
  Data: Date;
  Estado: UsuariosState;
  /** Foto de perfil: caminho `/uploads/<NIF>/Usuarios/{guid}.ext`, URL externa, ou enviar Base64/data URL no POST/PUT para gravar no servidor. */
  ImagemURL?: string | null;
  GruposID: number;
  Grupos?: Grupos;

  //Unico
  NIF?: string | null;
  UsuariosLogs?: UsuariosLogs[];
  /** Acesso à consola administrativa (`/admin`). */
  userMaster?: boolean;
  DataCriacao?: Date;
  DataInicio?: Date | null;
  DataTermino?: Date | null;
  /** Calculado na API — não persistido. */
  DataDias?: number;
  LicenceEstado?: LicenceEstado;
}

/** Corpo de `PUT /usuarios/:id/licenciamento`. */
export type UsuariosLicenciamentoAtualizacao = {
  DataInicio: Date | string;
  DataTermino: Date | string;
  LicenceEstado?: LicenceEstado;
};

/** Subconjunto usado em registo (não confundir com `UsuariosParcial.ts`). */
export interface UsuariosRegistoParcial {
  UsuariosID: number;
  Email: string;
  Senha: string;
  GruposID: number;
  FirstName: string;
  LastName: string;
}

/** Dados para completar registo — o `UsuariosID` vai no URL/método do repositório. */
export type UsuariosRegistoDados = Omit<UsuariosRegistoParcial, "UsuariosID"> & {
  ImagemURL?: string | null;
};
