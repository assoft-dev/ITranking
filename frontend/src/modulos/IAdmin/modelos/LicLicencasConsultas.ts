import type { LicencaEstado } from "./Enumeradores/LicencaEstado";
import type { LicPlanoNome } from "./Enumeradores/LicPlanoNome";
import type { LicTipoFaturacaoNome } from "./Enumeradores/LicTipoFaturacaoNome";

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
  Data_inicio: Date | string;
  Data_fim: Date | string;
  Criado_Em?: Date | string;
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
  Data_fim: Date | string;
  Dias_Restantes: number;
}
