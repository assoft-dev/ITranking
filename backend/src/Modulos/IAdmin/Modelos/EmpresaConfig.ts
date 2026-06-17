import type { Empresa } from "./Empresa.js";

const TAX_ENTITY_MAX_LENGTH = 20;

/**
 * Configurações da empresa para exportação SAF-T (AO).
 * Valores do produtor de software em hardcoded; dados do tenant derivados de {@link Empresa}.
 */
export class EmpresaConfig {
  private constructor(private readonly empresa: Empresa) {}

  static fromEmpresa(empresa: Empresa): EmpresaConfig {
    return new EmpresaConfig(empresa);
  }

  /** Conta fiscal básica (ex: "F" — facturação). */
  get contaFiscalBasica(): string {
    return "F";
  }

  /** Designação comercial do sujeito passivo. */
  get nomeDeNegocio(): string {
    const titulo = this.empresa.Referencias?.trim() ?? "";
    const nif = this.empresa.NIF?.trim() ?? "";
    return `${titulo} ${nif}`.trim();
  }

  /** Versão da aplicação produtora do ficheiro. */
  get produtoVersaoSoftware(): string {
    return "1.1.0.0";
  }

  /** Nome da aplicação / empresa produtora (formato XSD ProductID). */
  get produtoIDSoftware(): string {
    return "iSoft/ALBERTO AFONSO ADERITO SAPATO";
  }

  /** Número de validação atribuído à entidade produtora do software. */
  get numeroValidacaoSoftware(): string {
    return "98/AGT/2019";
  }

  /** NIF da entidade produtora do software. */
  get empresaSobreEmpresaProduto(): string {
    return "105012861CC0458";
  }

  /**
   * Estabelecimento a que respeita o ficheiro (TaxEntity).
   * Origem: {@link Empresa.EstabelecimentoComercial}; fallback "Global".
   */
  get entidadeTributaria(): string {
    const raw = this.empresa.EstabelecimentoComercial?.trim();
    if (!raw) return "Global";
    if (raw.length > TAX_ENTITY_MAX_LENGTH) {
      console.warn(
        `[SAF-T] EstabelecimentoComercial excede ${TAX_ENTITY_MAX_LENGTH} caracteres; truncado para TaxEntity.`,
      );
      return raw.slice(0, TAX_ENTITY_MAX_LENGTH);
    }
    return raw;
  }
}
