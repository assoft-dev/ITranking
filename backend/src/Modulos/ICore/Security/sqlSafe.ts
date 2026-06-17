/** Valida identificadores SQL dinâmicos (tabelas/colunas) — apenas alfanuméricos e underscore. */
export function assertSqlIdentifier(name: string, label = "identifier"): void {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Identificador SQL inválido: ${label}`);
  }
}
