import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Raiz do pacote `backend/` (contém `src/`, `package.json`, `uploads/`).
 * Desde `ICore/Helps/` sobe 4 níveis: Helps → ICore → Modulos → src → backend.
 */
export function getBackendPackageRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
}
