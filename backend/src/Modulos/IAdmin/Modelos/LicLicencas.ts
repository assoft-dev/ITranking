import type { LicencaEstado } from "./Enumeradores/LicencaEstado.js";
import type { LicPlanos } from "./LicPlanos.js";
import type { LicTiposFaturacao } from "./LicTiposFaturacao.js";
import type { Usuarios } from "./Usuarios.js";

/** Tabela `lic_Licencas` (DbCreateDatabase1.sql). */
export interface LicLicencas {
  LicencasID: string;
  UsuariosID: number;
  PlanosID: number;
  Tipos_FacturacaoID: number;
  Numero_licenca: string;
  Estado: LicencaEstado;
  Data_inicio: Date | string;
  Data_fim: Date | string;
  Criado_Em?: Date;

  Usuarios?: Usuarios | null;
  Planos?: LicPlanos | null;
  Tipos_Faturacao?: LicTiposFaturacao | null;
}

/** INSERT / UPDATE sem navegação (`LicencasID` gerado se omitido no INSERT). */
export type LicLicencasGuardarInput = Omit<
  LicLicencas,
  "Criado_Em" | "Usuarios" | "Planos" | "Tipos_Faturacao" | "LicencasID"
> & {
  LicencasID?: string;
};
