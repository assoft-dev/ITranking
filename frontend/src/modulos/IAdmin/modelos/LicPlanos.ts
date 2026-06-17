import type { LicPlanoNome } from "./Enumeradores/LicPlanoNome";
import type { LicFuncionalidades } from "./LicFuncionalidades";

/** Tabela `lic_Planos` (DbCreateDatabase1.sql). */
export interface LicPlanos {
  PlanosID?: number;
  Nome: LicPlanoNome;
  Preco_Mensal: number;
  Descricao?: string | null;
  Activo: boolean;
  Criado_Em?: Date | string;
  Funcionalidades?: LicFuncionalidades[];
}
