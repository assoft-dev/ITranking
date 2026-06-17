import type { Anos } from "./Enumeradores/Anos";
import type { ComercioType } from "./Enumeradores/ComercioType";
import type { FacturacaoType } from "./Enumeradores/FacturacaoType";
import type { Regimes } from "./Enumeradores/Regimes";
import type { EmpresaKey } from "./EmpresaDesktopKey";
import type { Provincias } from "./Enumeradores/Provincias";
import type { Regiao } from "./Enumeradores/Regiao";

export interface EmpresaDesktop {
  EmpresaDesktopID: number;
  Referencias: string | null;
  NIF: string | null;
  Regime: Regimes;
  ComercioType: ComercioType;
  FiscalYear: Anos;
  FacturacaoType: FacturacaoType;
  Telemovel: string | null;
  Rua: string | null;
  Email: string | null;
  WebSite: string | null;
  RegiaoLocal: Provincias;
  Regiao: Regiao;
  EstabelecimentoComercial: string | null;
  Validade_Proforma: string | null;
  QrGererected: boolean;
  Estado: boolean;
  LogoURL: string | null;
  created_at: Date;
  updated_at: Date;
  EmpresaKey: EmpresaKey[];
}
