import type { LicencaEstado } from "./Enumeradores/LicencaEstado.js";
import type { LicPlanoNome } from "./Enumeradores/LicPlanoNome.js";
import type { LicTipoFaturacaoNome } from "./Enumeradores/LicTipoFaturacaoNome.js";

/** Linha de `v_lic_licencas`. */
export interface LicLicencaVistaCompleta {
  LicencasID: string;
  Utilizador: string;
  Email: string;
  Plano: LicPlanoNome;
  Preco_Mensal: number;
  Tipo_Faturacao: LicTipoFaturacaoNome;
  Multiplicador: number;
  Desconto: number;
  Valor_Cobrado: number;
  Estado: LicencaEstado;
  Data_inicio: Date;
  Data_fim: Date;
  Criado_Em?: Date;
}

/** Linha de `v_lic_receita_mensal`. */
export interface LicReceitaMensal {
  Plano: LicPlanoNome;
  Total_Licencas: number;
  Receita_Mensal: number;
}

/** Linha de consulta de licenças a expirar. */
export interface LicAExpirar {
  LicencasID: string;
  Utilizador: string;
  Email: string;
  Plano: LicPlanoNome;
  Data_fim: Date;
  Dias_Restantes: number;
}
