/** Base HTTP do backend (sem `/api`) — uploads são servidos em `/uploads`, não em `/api/uploads`. */
export function uploadsBaseUrl(): string {
  const explicit = import.meta.env.VITE_API_URL;
  const raw =
    (typeof explicit === "string" && explicit.trim()
      ? explicit
      : import.meta.env.PROD
        ? import.meta.env.VITE_API_URL_PROD
        : import.meta.env.VITE_API_URL_DEV) ?? "";

  const trimmed = String(raw).trim();
  if (!trimmed) {
    return import.meta.env.DEV ? "http://localhost:3000" : "";
  }

  return trimmed.replace(/\/api\/?$/i, "").replace(/\/+$/, "");
}

/** Normaliza caminhos públicos gravados na BD para `/uploads/...`. */
function normalizeUploadPublicPath(trimmed: string): string {
  let path = trimmed.replace(/\\/g, "/");

  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) {
    return path;
  }

  if (!path.startsWith("/")) {
    path = `/${path}`;
  }

  // Corrige URLs legadas ou mal formadas: `/api/uploads/...` → `/uploads/...`
  path = path.replace(/^\/api\/uploads\//i, "/uploads/");

  if (!path.startsWith("/uploads/") && path.startsWith("/")) {
    const withoutSlash = path.slice(1);
    if (withoutSlash.toLowerCase().startsWith("uploads/")) {
      path = `/${withoutSlash}`;
    }
  }

  return path;
}

/** Data URL / URL absoluta / caminho `/uploads/...` / Base64 legado (BD). */
export function resolveImagemSrc(
  url: string | null | undefined,
): string | undefined {
  if (!url) return undefined;

  const trimmed = String(url).trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("http") || trimmed.startsWith("data:")) {
    return trimmed;
  }

  const publicPath = normalizeUploadPublicPath(trimmed);
  const base = uploadsBaseUrl();

  if (publicPath.startsWith("/uploads/") || publicPath.startsWith("uploads/")) {
    const path = publicPath.startsWith("/") ? publicPath : `/${publicPath}`;
    return base ? `${base}${path}` : path;
  }

  // LONGBLOB antigo: Base64 sem prefixo `data:image/...`
  if (/^[A-Za-z0-9+/=\s]+$/.test(trimmed) && trimmed.length >= 64) {
    return `data:image/jpeg;base64,${trimmed.replace(/\s/g, "")}`;
  }

  const path = publicPath.startsWith("/") ? publicPath : `/${publicPath}`;
  return base ? `${base}${path}` : path;
}
