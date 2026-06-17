import type { LicenceEstado } from "./Enumeradores/LicenceEstado.js";
import type { UsuariosState } from "./Enumeradores/UsuariosState.js";
import type { Empresa } from "./Empresa.js";
import type { Grupos } from "./Grupos.js";
import type { UsuariosLogs } from "./UsuariosLogs.js";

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
  /** Empresa associada por `Usuarios.NIF` = `Empresa.NIF` (JOIN na BD primária). */
  Empresa?: Empresa | null;
  UsuariosLogs?: UsuariosLogs[];
  userMaster?: boolean;
  /** Timestamp de criação do registo (`DEFAULT CURRENT_TIMESTAMP` na BD). */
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

/** Subconjunto usado em `POST /usuarios/:id/registar` (não confundir com `UsuariosParcial.ts`). */
export interface UsuariosRegistoParcial {
  UsuariosID: number;
  Email: string;
  Senha: string;
  GruposID: number;
  FirstName: string;
  LastName: string;
  ImagemURL: string | null;
}

/** Campos permitidos em `UsuariosRepository.AtualizarPerfil` (todos opcionais no pedido). */
export type UsuariosPerfilAtualizacao = Partial<
  Pick<Usuarios, "FirstName" | "LastName" | "ImagemURL">
>;

/** Dados para completar registo — o `UsuariosID` vai no URL/método do repositório. */
export type UsuariosRegistoDados = Omit<UsuariosRegistoParcial, "UsuariosID" | "ImagemURL"> & {
  /** Se omitido, mantém-se `ImagemURL` já gravada; `null` remove a imagem. */
  ImagemURL?: string | null;
};