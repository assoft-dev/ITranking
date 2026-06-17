import { mkdir } from "fs/promises";
import path from "node:path";
import { getUploadsRootDir, UPLOADS_PUBLIC_PREFIX } from "./saveGuidImage.js";

export const KEYS_SEGMENT = "Keys";
export const KEYS_FE_SUBDIR = "FE";
export const KEYS_SAFT_SUBDIR = "SAFT";
export const SOFTWARE_KEYS_DIRNAME = "_software";

export const TENANT_IMAGE_SEGMENTS = [
  "Empresa",
  "Clientes",
  "Produtos",
  "Usuarios",
  "Colaboradores",
] as const;

export type TenantImageSegment = (typeof TENANT_IMAGE_SEGMENTS)[number];

/** Subpasta fixa para chave do produtor (software), dentro de `_software/Keys`. */
export const SOFTWARE_KEYS_EMPRESA_SUBDIR = "Empresa";

export function sanitizeNifSegment(nif: string): string {
  const clean = String(nif ?? "").trim().replace(/[^a-zA-Z0-9]/g, "");
  if (!clean) throw new Error("NIF inválido.");
  return clean;
}

/** Pasta absoluta do tenant: `uploads/{nif}`. */
export function getTenantUploadDir(nif: string): string {
  return path.join(getUploadsRootDir(), sanitizeNifSegment(nif));
}

/** Caminho público: `/uploads/{nif}/...segments`. */
export function getTenantPublicPath(nif: string, ...segments: string[]): string {
  const seg = sanitizeNifSegment(nif);
  const rest = segments.filter(Boolean).join("/");
  return rest
    ? `${UPLOADS_PUBLIC_PREFIX}/${seg}/${rest}`
    : `${UPLOADS_PUBLIC_PREFIX}/${seg}`;
}

/** Pasta absoluta das chaves do tenant: `uploads/{nif}/Keys`. */
export function getTenantKeysDir(nif: string): string {
  return path.join(getTenantUploadDir(nif), KEYS_SEGMENT);
}

/** Pasta absoluta das chaves globais do produtor: `uploads/_software/Keys`. */
export function getSoftwareKeysDir(): string {
  return path.join(getUploadsRootDir(), SOFTWARE_KEYS_DIRNAME, KEYS_SEGMENT);
}

/** Cria estrutura completa do tenant ao registar/provisionar. */
export async function ensureTenantUploadStructure(nif: string): Promise<void> {
  const root = getTenantUploadDir(nif);
  for (const segment of TENANT_IMAGE_SEGMENTS) {
    await mkdir(path.join(root, segment), { recursive: true });
  }
  await mkdir(path.join(root, KEYS_SEGMENT, KEYS_FE_SUBDIR), { recursive: true });
  await mkdir(path.join(root, KEYS_SEGMENT, KEYS_SAFT_SUBDIR), { recursive: true });
  await mkdir(path.join(root, KEYS_SEGMENT, "App"), { recursive: true });
}

/** Cria pasta da chave PEM do produtor no arranque do servidor. */
export async function ensureSoftwareKeysDirectory(): Promise<void> {
  await mkdir(path.join(getSoftwareKeysDir(), SOFTWARE_KEYS_EMPRESA_SUBDIR), {
    recursive: true,
  });
}

/** Indica se o path relativo (sem prefixo `/uploads/`) aponta para chaves PEM. */
export function isKeysRelativePath(relNorm: string): boolean {
  return /(^|\/)Keys(\/|$)/i.test(relNorm);
}
