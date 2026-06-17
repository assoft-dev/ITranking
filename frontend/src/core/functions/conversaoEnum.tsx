export function normalizeEnumToFormValue<T extends Record<string, number>>(
  enumObj: T,
  v: unknown,
): number | undefined {
  if (v === null || v === undefined || v === "") return undefined;
  if (typeof v === "number" && Number.isFinite(v)) {
    const allowed = new Set(
      Object.values(enumObj).filter((x): x is number => typeof x === "number"),
    );
    return allowed.has(v) ? v : undefined;
  }
  if (typeof v === "string") {
    const trimmed = v.trim();
    if (!trimmed) return undefined;

    const allowed = new Set(
      Object.values(enumObj).filter((x): x is number => typeof x === "number"),
    );

    // Chave exacta do objeto enum (ex.: "Ano2019", "Facturacao")
    if (trimmed in enumObj && typeof enumObj[trimmed as keyof T] === "number") {
      return enumObj[trimmed as keyof T] as number;
    }

    // Valor numérico em string (ex.: "1")
    const asNum = Number(trimmed);
    if (Number.isFinite(asNum) && allowed.has(asNum)) {
      return asNum;
    }

    // Legado: normalização tipo UPPER_SNAKE
    const key = trimmed.replace(/\s+/g, "_").toUpperCase() as keyof T;
    if (key in enumObj && typeof enumObj[key] === "number") {
      return enumObj[key] as number;
    }

    // Chave case-insensitive
    const lower = trimmed.toLowerCase();
    const matchedKey = (Object.keys(enumObj) as (keyof T)[]).find(
      (k) => typeof k === "string" && String(k).toLowerCase() === lower,
    );
    if (
      matchedKey !== undefined &&
      matchedKey in enumObj &&
      typeof enumObj[matchedKey] === "number"
    ) {
      return enumObj[matchedKey] as number;
    }
  }
  return undefined;
}