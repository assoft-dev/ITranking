import { access } from "fs/promises";
import path from "node:path";
import { getBackendPackageRoot } from "./backendPackageRoot.js";
import { getUploadsRootDir } from "./saveGuidImage.js";
import { isProductionNode } from "./tenantDatabaseName.js";

export type UploadPathKind = "imagem" | "chave" | "ficheiro";

export function getUploadsRootSource(): "UPLOAD_DIR" | "default" {
  return process.env.UPLOAD_DIR?.trim() ? "UPLOAD_DIR" : "default";
}

/** Regista no arranque qual pasta de disco serve `/uploads/...`. */
export async function logUploadsStartup(): Promise<void> {
  const root = getUploadsRootDir();
  const source = getUploadsRootSource();
  const configured = process.env.UPLOAD_DIR?.trim() || null;
  const defaultPath = path.join(getBackendPackageRoot(), "uploads");

  let exists = false;
  try {
    await access(root);
    exists = true;
  } catch {
    exists = false;
  }

  console.info("[Uploads] ── pasta de ficheiros (imagens e chaves PEM) ──");
  console.info(`[Uploads] Raiz no disco: ${root}`);
  if (source === "UPLOAD_DIR") {
    console.info(`[Uploads] Origem: variável UPLOAD_DIR (raw)=${configured}`);
    if (configured && configured.includes("=") && configured.includes("/")) {
      console.warn(
        "[Uploads] AVISO: UPLOAD_DIR parece conter dois caminhos. Use apenas um, ex.: UPLOAD_DIR=/data/uploads",
      );
    }
  } else {
    console.info(`[Uploads] Origem: defeito (sem UPLOAD_DIR) → ${defaultPath}`);
  }
  console.info(`[Uploads] Pasta acessível: ${exists ? "sim" : "não (criada ao primeiro upload)"}`);
  console.info("[Uploads] URL HTTP: /uploads/<NIF>/Empresa|Clientes|Produtos|Usuarios|Colaboradores|Keys/...");

  if (isProductionNode() && source === "default") {
    console.warn(
      "[Uploads] AVISO: UPLOAD_DIR não definido em produção. Ficheiros em backend/uploads são PERDIDOS em cada redeploy (Coolify/Docker).",
    );
    console.warn(
      "[Uploads] Solução Coolify: volume persistente em /data/uploads + UPLOAD_DIR=/data/uploads",
    );
  }

  const rootNorm = root.replace(/\\/g, "/").toLowerCase();
  if (
    isProductionNode() &&
    source === "UPLOAD_DIR" &&
    (rootNorm.includes("/app/") || rootNorm.endsWith("/backend/uploads"))
  ) {
    console.warn(
      "[Uploads] AVISO: UPLOAD_DIR aponta para dentro da pasta de deploy — ficheiros podem ser apagados no redeploy.",
    );
  }
}

/** Regista leitura/gravação/remoção de ficheiro no disco. */
export function logUploadPath(
  acao: "ler" | "gravar" | "apagar",
  tipo: UploadPathKind,
  absPath: string,
  detalhe?: string,
): void {
  const extra = detalhe ? ` — ${detalhe}` : "";
  console.info(`[Uploads] ${acao} ${tipo}: ${absPath}${extra}`);
}
