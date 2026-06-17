import type { LicTipoFaturacaoNome } from "./Enumeradores/LicTipoFaturacaoNome.js";

/** Tabela `lic_Tipos_faturacao` (DbCreateDatabase1.sql). */
export interface LicTiposFaturacao {
  Tipos_FacturacaoID?: number;
  Nome: LicTipoFaturacaoNome;
  Multiplicador: number;
  Desconto: number;
}
