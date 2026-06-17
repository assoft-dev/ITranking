import type { LicPlanoNome } from "./Enumeradores/LicPlanoNome.js";
import type { LicFuncionalidades } from "./LicFuncionalidades.js";

/** Tabela `lic_Planos` (DbCreateDatabase1.sql). */
export interface LicPlanos {
  PlanosID?: number;
  Nome: LicPlanoNome;
  Preco_Mensal: number;
  Descricao?: string | null;
  Activo: boolean;
  Criado_Em?: Date;

  Funcionalidades?: LicFuncionalidades[];
}
