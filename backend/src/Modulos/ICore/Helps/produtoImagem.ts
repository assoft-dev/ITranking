/** Alinhado a `ProdutosArmazem.Imagem` — coluna SQL `VARCHAR(500)`. */
const MAX_IMAGEM_LENGTH = 500;

/**
 * Valor pronto para gravar em `Imagem`: trim e limite de tamanho.
 * URLs `http(s)://` podem ser truncadas ao limite da coluna.
 * Data URLs / Base64 longos não cabem em 500 caracteres → devolve `null` (usar URL de ficheiro ou CDN).
 */
export function normalizeProdutoImagemForDb(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (s === "") return null;
  if (s.length <= MAX_IMAGEM_LENGTH) return s;
  if (s.startsWith("http://") || s.startsWith("https://")) return s.slice(0, MAX_IMAGEM_LENGTH);
  return null;
}
