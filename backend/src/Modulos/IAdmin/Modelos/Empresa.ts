import type { Anos } from "../../IComercial/Modelos/Enumeradores/Anos.js";
import type { ComercioType } from "./Enumeradores/ComercioType.js";
import type { FacturacaoType } from "../../IComercial/Modelos/Enumeradores/FacturacaoType.js";
import type { Moeda } from "../../IComercial/Modelos/Enumeradores/Moeda.js";
import type { Provincias } from "../../IComercial/Modelos/Enumeradores/Provincias.js";
import type { Regiao } from "./Enumeradores/Regiao.js";
import type { Regimes } from "./Enumeradores/Regimes.js";
import type { Usuarios } from "./Usuarios.js";

export interface Empresa {
  EmpresaID?: number;
  Referencias?: string | null;
  NIF?: string | null;
  Regime: Regimes;
  ComercioType: ComercioType;
  Moeda: Moeda;
  FiscalYear: Anos;
  FacturacaoType: FacturacaoType;
  /** Logo da empresa: caminho público `/uploads/<NIF>/Empresa/{guid}.ext` (gravado no disco) ou URL externa; enviar data URL / Base64 no POST/PUT para o servidor guardar ficheiro. */
  Photos_1?: string | null;
  Telemovel?: string | null;
  Rua?: string | null;
  Email?: string | null;
  Ramo?: string | null;
  WebSite?: string | null;
  Fax?: string | null;
  Banco_1?: string | null;
  Banco_2?: string | null;
  Banco_3?: string | null;
  Banco_4?: string | null;
  RegiaoLocal: Provincias;
  Regiao: Regiao;
  EstabelecimentoComercial?: string | null;
  Validade_Proforma?: string | null;
  QrGererected: boolean;
  Estado: boolean;
  EmpresaEnderecos?: EmpresaEnderecos | null;

  Usuarios?: Usuarios[] | null;
}

export type EmpresaGuardarInput = Omit<
  Empresa,
  "EmpresaID" | "EmpresaEnderecos"
> & {
  EmpresaEnderecos?: Omit<EmpresaEnderecos, "EmpresaEnderecoID"> | null;
};

export interface EmpresaEnderecos {
  EmpresaEnderecoID?: number;
  EmpresaID?: number;
  RuaNome?: string | null;
  NumeroContrucao?: string | null;
  DetalhesEndereco?: string | null;
  CodigoPostal?: string | null;
  Capital?: string | null;
  Cidade: Provincias;
  Provincias: Provincias;
  Empresa?: Empresa[] | null;
}

export interface EmpresaVisualizarOutput {
  NIF?: string | null;
  Regime: Regimes;
  ComercioType: ComercioType;
  FacturacaoType: FacturacaoType;
}

export interface EmpresaVisualizarOutput {
  NIF?: string | null;
  Regime: Regimes;
  ComercioType: ComercioType;
  FacturacaoType: FacturacaoType;
}

