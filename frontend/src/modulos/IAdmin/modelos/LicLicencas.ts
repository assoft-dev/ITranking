import type { LicencaEstado } from "./Enumeradores/LicencaEstado";
import type { LicPlanos } from "./LicPlanos";
import type { LicTiposFaturacao } from "./LicTiposFaturacao";
import type { Usuarios } from "./Usuarios";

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
  Criado_Em?: Date | string;

  Usuarios?: Usuarios | null;
  Planos?: LicPlanos | null;
  Tipos_Faturacao?: LicTiposFaturacao | null;
}

export type LicLicencasGuardarInput = Omit<
  LicLicencas,
  "Criado_Em" | "Usuarios" | "Planos" | "Tipos_Faturacao" | "LicencasID"
> & {
  LicencasID?: string;
};
