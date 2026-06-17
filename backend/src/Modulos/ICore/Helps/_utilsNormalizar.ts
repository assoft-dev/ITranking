export function normalizeNullableString(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  return String(value);
}

export function toTinyInt(value: unknown): 0 | 1 {
  if (value === true || value === 1 || value === "1") return 1;
  return 0;
}

export function normalizeDate(value: unknown): string {
  const fmt = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ");

  if (value instanceof Date) return fmt(value);

  if (value === null || value === undefined) return String(value);

  if (typeof value === "string") {
    const s = value.trim();

    // Já no formato esperado pelo MySQL DATETIME
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) return s;

    // "2026-04-07 18:23:26.327" -> "2026-04-07 18:23:26"
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d+$/.test(s)) {
      return s.slice(0, 19);
    }

    // ISO (com T, ms, Z, offset, etc.) -> normaliza
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) return fmt(d);
    return s;
  }

  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? String(value) : fmt(d);
}

/**
 * Converte `Date`, ISO datetime ou `"HH:MM"` / `"HH:MM:SS"` para `HH:MM:SS` (MySQL `TIME`).
 * Evita enviar ISO completo (ex.: `2026-04-14T06:00:00.000Z`) para colunas `TIME`.
 */
export function normalizeTime(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().slice(11, 19);
  }
  if (value === null || value === undefined || value === "") {
    return "00:00:00";
  }
  const s = String(value).trim();
  const timeOnly = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;
  const m = timeOnly.exec(s);
  if (m) {
    const hh = (m[1] ?? "0").padStart(2, "0");
    const mm = m[2] ?? "00";
    const ss = (m[3] ?? "00").padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    return d.toISOString().slice(11, 19);
  }
  return s;
}

/** Converte valor vindo da BD (Date ou string) para `Date` nos modelos TypeScript. */
export function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (value === null || value === undefined || value === "") return new Date(0);
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? new Date(0) : d;
}

export function toDateOrNull(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return value;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}
