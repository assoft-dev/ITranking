-- Tenant mínimo iEscola (placeholder — expandir com módulos IComercial/IRH)
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS TenantMeta (
  id INT NOT NULL PRIMARY KEY DEFAULT 1,
  provisioned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  note VARCHAR(255) NULL DEFAULT 'Tenant IEscola provisionado'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO TenantMeta (id, note) VALUES (1, 'Tenant IEscola provisionado');

SET FOREIGN_KEY_CHECKS = 1;
