import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "node:path";
import { getBackendPackageRoot } from "./backendPackageRoot.js";
import {
  getTenantPublicPath,
  getTenantUploadDir,
  isKeysRelativePath,
  sanitizeNifSegment,
  type TenantImageSegment,
} from "./uploadPaths.js";
import { logUploadPath } from "./uploadPathsLog.js";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

/** Prefixo HTTP servido por `express.static` (pasta = `getUploadsRootDir()`). */
export const UPLOADS_PUBLIC_PREFIX = "/uploads";

export type ImageUploadSegment = TenantImageSegment;

/**
 * Normaliza UPLOAD_DIR quando o valor foi colado errado no painel
 * (ex.: `/data/uploads=/home/root/isoft-uploads` → `/data/uploads`).
 */
function normalizeUploadDirEnv(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;

  const pathLike = /^\/[^=]+=\/[^=]+/.test(trimmed);
  if (pathLike) {
    const first = trimmed.split("=")[0]?.trim() ?? trimmed;
    console.warn(
      `[Uploads] UPLOAD_DIR mal formatado: "${trimmed}". A usar apenas: "${first}"`,
    );
    return first;
  }

  return trimmed;
}

/**
 * Pasta de uploads no disco. `UPLOAD_DIR` (absoluto ou relativo ao cwd) sobrepõe o defeito
 * `{backend}/uploads`.
 */
export function getUploadsRootDir(): string {
  const fromEnv = process.env.UPLOAD_DIR?.trim();
  if (fromEnv) return path.resolve(normalizeUploadDirEnv(fromEnv));
  return path.join(getBackendPackageRoot(), "uploads");
}

/**
 * Remove do disco um ficheiro referenciado por caminho público `/uploads/...`.
 * Ignora URLs externas, data URLs, Base64 e caminhos sob `.../Keys/` (PEM).
 */
export async function deleteUploadFileByPublicPath(raw: string | null | undefined): Promise<void> {
  if (raw == null) return;
  const s = String(raw).trim();
  if (!s) return;
  const lower = s.toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://")) return;
  if (lower.startsWith("data:")) return;
  const prefix = `${UPLOADS_PUBLIC_PREFIX}/`.toLowerCase();
  if (!lower.startsWith(prefix)) return;

  const relative = s.slice(UPLOADS_PUBLIC_PREFIX.length).replace(/^\/+/, "");
  if (!relative || relative.includes("..")) return;
  const relNorm = relative.replace(/\\/g, "/");
  if (isKeysRelativePath(relNorm)) return;

  const root = getUploadsRootDir();
  const abs = path.resolve(path.join(root, ...relNorm.split("/")));
  const rootResolved = path.resolve(root);
  const absLower = abs.toLowerCase();
  const rootLower = rootResolved.toLowerCase();
  if (
    absLower !== rootLower &&
    !absLower.startsWith(rootLower + path.sep.toLowerCase())
  ) {
    return;
  }

  try {
    await unlink(abs);
    logUploadPath("apagar", "ficheiro", abs, `ref=${s}`);
  } catch (e: unknown) {
    const code = (e as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") {
      console.warn("deleteUploadFileByPublicPath:", e);
    }
  }
}

function extFromMime(mime: string): string {
  const part = mime.split(";")[0]?.trim().toLowerCase() ?? "";
  return MIME_TO_EXT[part] ?? ".bin";
}

function decodeToBufferAndExt(s: string): { buffer: Buffer; ext: string } | null {
  const trimmed = s.trim();
  const dataUrl = /^data:([^,]+),([\s\S]*)$/i.exec(trimmed);
  if (dataUrl) {
    const header = dataUrl[1];
    const payload = dataUrl[2];
    if (header === undefined || payload === undefined) return null;
    const isBase64 = /;base64$/i.test(header);
    const mime = header.replace(/;base64$/i, "").trim();
    const ext = extFromMime(mime);
    try {
      const buffer = isBase64
        ? Buffer.from(payload.replace(/\s/g, ""), "base64")
        : Buffer.from(decodeURIComponent(payload), "utf8");
      if (!buffer.length) return null;
      return { buffer, ext };
    } catch {
      return null;
    }
  }

  const compact = trimmed.replace(/\s/g, "");
  if (/^[A-Za-z0-9+/]+=*$/.test(compact) && compact.length > 80) {
    try {
      const buffer = Buffer.from(compact, "base64");
      if (buffer.length < 4) return null;
      if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { buffer, ext: ".jpg" };
      if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return { buffer, ext: ".png" };
      if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) return { buffer, ext: ".gif" };
      if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) return { buffer, ext: ".webp" };
      return { buffer, ext: ".bin" };
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Se `value` for data URL / Base64 de imagem, grava em `uploads/{nif}/{segment}/` e devolve o caminho público.
 * URLs `http(s)://` ou caminhos já sob `/uploads/{nif}/{segment}/` mantêm-se.
 */
export async function saveIncomingImageAsGuidPath(
  value: unknown,
  segment: ImageUploadSegment,
  nif: string,
): Promise<string | null> {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (s === "") return null;

  const nifClean = sanitizeNifSegment(nif);

  const lower = s.toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://")) return s;

  const expected = `${getTenantPublicPath(nifClean, segment)}/`.toLowerCase();
  if (lower.startsWith(expected)) return s;

  const decoded = decodeToBufferAndExt(s);
  if (!decoded) return null;

  const dir = path.join(getTenantUploadDir(nifClean), segment);
  await mkdir(dir, { recursive: true });
  const fileName = `${randomUUID()}${decoded.ext}`;
  const absPath = path.join(dir, fileName);
  await writeFile(absPath, decoded.buffer);
  logUploadPath("gravar", "imagem", absPath, `segmento=${segment} nif=${nifClean}`);

  return getTenantPublicPath(nifClean, segment, fileName);
}
