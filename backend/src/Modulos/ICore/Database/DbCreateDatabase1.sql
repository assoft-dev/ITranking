-- Criação das tabelas referentes aos modelos TypeScript, agora usando ENUM diretamente em cada coluna
CREATE DATABASE IF NOT EXISTS IEscolaUser
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE IEscolaUser;

-- -----------------------------------------------------
-- Table Permissoes
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Permissoes (
    PermissionID INT NOT NULL AUTO_INCREMENT,
    Description TEXT DEFAULT NULL,
    Empresa TINYINT(1) NOT NULL DEFAULT 0,
    EmpresaNovo TINYINT(1) NOT NULL DEFAULT 0,
    EmpresaGuardar TINYINT(1) NOT NULL DEFAULT 0,
    EmpresaConsultas TINYINT(1) NOT NULL DEFAULT 0,
    EmpresaApagar TINYINT(1) NOT NULL DEFAULT 0,
    Clientes TINYINT(1) NOT NULL DEFAULT 0,
    ClientesNovo TINYINT(1) NOT NULL DEFAULT 0,
    ClientesGuardar TINYINT(1) NOT NULL DEFAULT 0,
    ClientesConsultas TINYINT(1) NOT NULL DEFAULT 0,
    ClientesApagar TINYINT(1) NOT NULL DEFAULT 0,
    ClientesReport TINYINT(1) NOT NULL DEFAULT 0,
    Fornecedores TINYINT(1) NOT NULL DEFAULT 0,
    FornecedoresNovo TINYINT(1) NOT NULL DEFAULT 0,
    FornecedoresGuardar TINYINT(1) NOT NULL DEFAULT 0,
    FornecedoresConsultas TINYINT(1) NOT NULL DEFAULT 0,
    FornecedoresApagar TINYINT(1) NOT NULL DEFAULT 0,
    Usuarios TINYINT(1) NOT NULL DEFAULT 0,
    UsuariosNovo TINYINT(1) NOT NULL DEFAULT 0,
    UsuariosGuardar TINYINT(1) NOT NULL DEFAULT 0,
    UsuariosConsultas TINYINT(1) NOT NULL DEFAULT 0,
    UsuariosApagar TINYINT(1) NOT NULL DEFAULT 0,
    UsuariosReport TINYINT(1) NOT NULL DEFAULT 0,
    UsuariosLogs TINYINT(1) NOT NULL DEFAULT 0,
    Grupo TINYINT(1) NOT NULL DEFAULT 0,
    GruposNovo TINYINT(1) NOT NULL DEFAULT 0,
    GruposGuardar TINYINT(1) NOT NULL DEFAULT 0,
    GruposConsultas TINYINT(1) NOT NULL DEFAULT 0,
    GruposApagar TINYINT(1) NOT NULL DEFAULT 0,
    Permissoess TINYINT(1) NOT NULL DEFAULT 0,
    Categorias TINYINT(1) NOT NULL DEFAULT 0,
    CategoriasNovo TINYINT(1) NOT NULL DEFAULT 0,
    CategoriasGuardar TINYINT(1) NOT NULL DEFAULT 0,
    CategoriasConsultas TINYINT(1) NOT NULL DEFAULT 0,
    CategoriasApagar TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosArmazem TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosArmazemNovo TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosArmazemGuardar TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosArmazemConsultas TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosArmazemApagar TINYINT(1) NOT NULL DEFAULT 0,
    Produtos TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosNovo TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosGuardar TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosConsultas TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosApagar TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosReport TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosEstornos TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosInsencoes TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosAuditoria TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosAuditoriaApagar TINYINT(1) NOT NULL DEFAULT 0,
    ProdutosAuditoriaReport TINYINT(1) NOT NULL DEFAULT 0,
    Backup TINYINT(1) NOT NULL DEFAULT 0,
    BackupManual TINYINT(1) NOT NULL DEFAULT 0,
    BackupAutomatico TINYINT(1) NOT NULL DEFAULT 0,
    Caixas TINYINT(1) NOT NULL DEFAULT 0,
    CaixasNovo TINYINT(1) NOT NULL DEFAULT 0,
    CaixasGuardar TINYINT(1) NOT NULL DEFAULT 0,
    CaixasConsultas TINYINT(1) NOT NULL DEFAULT 0,
    CaixasApagar TINYINT(1) NOT NULL DEFAULT 0,
    CaixasHistoricos TINYINT(1) NOT NULL DEFAULT 0,
    CaixasReport TINYINT(1) NOT NULL DEFAULT 0,
    Dashboards TINYINT(1) NOT NULL DEFAULT 1,
    DashboardProdutos TINYINT(1) NOT NULL DEFAULT 0,
    DashboardClientes TINYINT(1) NOT NULL DEFAULT 0,
    DashboardUsuarios TINYINT(1) NOT NULL DEFAULT 0,
    DashboardVendas TINYINT(1) NOT NULL DEFAULT 0,
    Tela_Operacoes TINYINT(1) NOT NULL DEFAULT 0,
    Tela_Operacoes_f7 TINYINT(1) NOT NULL DEFAULT 0,
    Tela_Operacoes_clientes TINYINT(1) NOT NULL DEFAULT 0,
    Tela_Operacoes_produtos TINYINT(1) NOT NULL DEFAULT 0,
    Tela_Operacoes_reemprimir TINYINT(1) NOT NULL DEFAULT 0,
    Logistica TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaArmazens TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaArmazensNovo TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaArmazensGuardar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaArmazensConsultas TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaArmazensApagar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaTransferencias TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaTransferenciasNovo TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaTransferenciasGuardar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaTransferenciasConsultas TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaTransferenciasApagar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaEncomendas TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaEncomendasNovo TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaEncomendasGuardar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaEncomendasConsultas TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaEncomendasApagar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaExpedicao TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaExpedicaoNovo TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaExpedicaoGuardar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaExpedicaoConsultas TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaExpedicaoApagar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaGuiasRemessa TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaGuiasRemessaNovo TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaGuiasRemessaGuardar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaGuiasRemessaConsultas TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaGuiasRemessaApagar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaAuditoria TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaAuditoriaNovo TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaAuditoriaGuardar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaAuditoriaConsultas TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaAuditoriaApagar TINYINT(1) NOT NULL DEFAULT 0,
    LogisticaRelatorios TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (PermissionID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table Grupos
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Grupos (
    GruposID INT NOT NULL AUTO_INCREMENT,
    Descricao TEXT DEFAULT NULL,
    Comentario TEXT DEFAULT NULL,
    Detalhes TEXT DEFAULT NULL,
    PermissionID INT NOT NULL,
    PRIMARY KEY (GruposID),
    FOREIGN KEY (PermissionID) REFERENCES Permissoes(PermissionID) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table Empresa (BD primária — sem tenant)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Empresa (
  EmpresaID INT NOT NULL AUTO_INCREMENT,
  Referencias VARCHAR(500) NULL,
  NIF VARCHAR(32) NOT NULL,
  Regime ENUM('EXCLUSAO','SIMPLIFICADO','GERAL','CAIXA','INDEFINIDO') NOT NULL,
  ComercioType ENUM(
    'NDEFINIDO','PRESTAÇÃOSERVICO','COMERCIOGERAL','COMERCIOGERAL_ARMAZEM','PRESTAÇÃO_SERVICO_BANCA'
  ) NOT NULL,
  Moeda ENUM(
    'AOA','EUR','USD','GBP','CNY','JPY','CHF','CAD','AUD','ZAR','INR'
  ) NOT NULL,
  FiscalYear ENUM(
    'Ano2019','Ano2020','Ano2021','Ano2022','Ano2023','Ano2024','Ano2025','Ano2026','Ano2027','Ano2028','Ano2029',
    'Ano2030','Ano2031','Ano2032','Ano2033','Ano2034','Ano2035'
  ) NOT NULL,
  FacturacaoType ENUM('SAFT_AO','FATURACAO_ELETRONICA') NOT NULL,
  Photos_1 VARCHAR(500) NULL,
  Telemovel VARCHAR(500) NULL,
  Rua VARCHAR(500) NULL,
  Email VARCHAR(500) NULL,
  Ramo VARCHAR(500) NULL,
  WebSite VARCHAR(500) NULL,
  Fax VARCHAR(500) NULL,
  Banco_1 VARCHAR(500) NULL,
  Banco_2 VARCHAR(500) NULL,
  Banco_3 VARCHAR(500) NULL,
  Banco_4 VARCHAR(500) NULL,
  RegiaoLocal ENUM(
    'MALANJE','CABINDA','CUBANGO','CUANDO','BIE','HUILA','BENGO','MOXICO','MOXICOLESTE','MOXICOOESTE',
    'HUAMBO','ICOLEBENGO','NAMIBE','LUANDA','K_SUL','K_NORTE','BENGUELA','UIGE'
  ) NOT NULL,
  Regiao ENUM(
    'ANGOLA','CABO_VERDE','GUINE_BISSAU','MOZAMBIQUE','SAO_TOME_PRINCIPE','TIMOR_LESTE','PORTUGAL','USA'
  ) NOT NULL,
  EstabelecimentoComercial VARCHAR(500) NULL,
  Validade_Proforma VARCHAR(500) NULL,
  QrGererected TINYINT(1) NOT NULL DEFAULT 0,
  Estado TINYINT(1) NOT NULL,
  PRIMARY KEY (EmpresaID),
  UNIQUE KEY UK_Empresa_NIF (NIF)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table EmpresaEnderecos
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS EmpresaEnderecos (
  EmpresaEnderecoID INT NOT NULL AUTO_INCREMENT,
  RuaNome VARCHAR(500) NULL,
  NumeroContrucao VARCHAR(500) NULL,
  DetalhesEndereco VARCHAR(500) NULL,
  CodigoPostal VARCHAR(500) NULL,
  Capital VARCHAR(500) NULL,
  Cidade ENUM(
    'MALANJE','CABINDA','CUBANGO','CUANDO','BIE','HUILA','BENGO','MOXICO','MOXICOLESTE','MOXICOOESTE',
    'HUAMBO','ICOLEBENGO','NAMIBE','LUANDA','K_SUL','K_NORTE','BENGUELA','UIGE'
  ) NOT NULL,
  Provincias ENUM(
    'MALANJE','CABINDA','CUBANGO','CUANDO','BIE','HUILA','BENGO','MOXICO','MOXICOLESTE','MOXICOOESTE',
    'HUAMBO','ICOLEBENGO','NAMIBE','LUANDA','K_SUL','K_NORTE','BENGUELA','UIGE'
  ) NOT NULL,
  EmpresaID INT NOT NULL,
  PRIMARY KEY (EmpresaEnderecoID),
  CONSTRAINT FK_EmpresaEnderecos_Empresa FOREIGN KEY (EmpresaID) REFERENCES Empresa (EmpresaID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table EmpresaDesktop (utilizando ENUMs reais)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS EmpresaDesktop (
    EmpresaDesktopID INT NOT NULL AUTO_INCREMENT,
    Referencias TEXT DEFAULT NULL,
    NIF VARCHAR(32) DEFAULT NULL,
    Regime ENUM('SIMPLES','NORMAL') NOT NULL,
    ComercioType ENUM('RETAIL','WHOLESALE') NOT NULL,
    FiscalYear ENUM('2021','2022','2023','2024') NOT NULL,
    FacturacaoType ENUM('SAFT_AO','FATURACAO_ELETRONICA') NOT NULL,
    Telemovel VARCHAR(32) DEFAULT NULL,
    Rua TEXT DEFAULT NULL,
    Email VARCHAR(255) DEFAULT NULL,
    WebSite VARCHAR(255) DEFAULT NULL,
    RegiaoLocal ENUM('LUANDA','BENGUELA','HUAMBO','HUILA','CABINDA','CUNENE','MALANJE','BIE','MOXICO','ZAIRE','UIGE','NAMIBE','KWANZA-SUL','KWANZA-NORTE','LUNDA-NORTE','LUNDA-SUL','BENGO','CUANZA-NORTE','CUANDO-CUBANGO') NOT NULL,
    Regiao ENUM('NORTE','SUL','CENTRO','LESTE','OESTE') NOT NULL,
    EstabelecimentoComercial TEXT DEFAULT NULL,
    Validade_Proforma VARCHAR(64) DEFAULT NULL,
    QrGererected TINYINT(1) NOT NULL DEFAULT 0,
    Estado TINYINT(1) NOT NULL DEFAULT 1,
    LogoURL TEXT DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (EmpresaDesktopID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table EmpresaDesktopKey
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS EmpresaDesktopKey (
    EmpresaKeyID INT NOT NULL AUTO_INCREMENT,
    hardware_id VARCHAR(255) NOT NULL,
    license_Key VARCHAR(255) NOT NULL,
    Estado TINYINT(1) NOT NULL DEFAULT 1,
    DataCreate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    DataExpire DATETIME NOT NULL,
    EmpresaID INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (EmpresaKeyID),
    FOREIGN KEY (EmpresaID) REFERENCES EmpresaDesktop(EmpresaDesktopID) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table EmpresaDemo (pedidos de demonstração — BD primária)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS EmpresaDemo (
  EmpresaDemoID INT NOT NULL AUTO_INCREMENT,
  EmpresaID INT NULL,
  Descricao VARCHAR(500) NOT NULL,
  Email VARCHAR(255) NOT NULL,
  Empresa VARCHAR(255) NOT NULL,
  Quantidade VARCHAR(50) NOT NULL,
  DataReuniao DATE NOT NULL,
  Hora VARCHAR(10) NOT NULL,
  Criado_Em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (EmpresaDemoID),
  KEY IX_EmpresaDemo_Email (Email),
  CONSTRAINT FK_EmpresaDemo_Empresa
    FOREIGN KEY (EmpresaID) REFERENCES Empresa (EmpresaID)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table Usuarios (usando ENUM para Estado)
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS Usuarios (
    UsuariosID INT NOT NULL AUTO_INCREMENT,
    FirstName VARCHAR(64) NOT NULL,
    LastName VARCHAR(64) DEFAULT NULL,
    Senha VARCHAR(255) DEFAULT NULL,
    Email VARCHAR(255) NOT NULL UNIQUE,
    Data DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Estado ENUM('ACTIVO','PREACTIVE','CANCELADO','INATIVO','BLOQUEADO') NOT NULL,
    ImagemURL TEXT DEFAULT NULL,
    GruposID INT NOT NULL,
    NIF VARCHAR(32) DEFAULT NULL,
    userMaster TINYINT(1) NOT NULL DEFAULT 0,
    DataCriacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    DataInicio DATETIME NULL DEFAULT NULL,
    DataTermino DATETIME NULL DEFAULT NULL,
    LicenceEstado ENUM('CANCELADO','ACTVO') NOT NULL DEFAULT 'ACTVO',
    PRIMARY KEY (UsuariosID),
    FOREIGN KEY (GruposID) REFERENCES Grupos(GruposID) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT FK_Usuarios_Empresa_NIF FOREIGN KEY (NIF) REFERENCES Empresa(NIF) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- Table UsuariosLogs
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS UsuariosLogs (
    UsuariosLogsID INT NOT NULL AUTO_INCREMENT,
    Descricao TEXT DEFAULT NULL,
    Operacao VARCHAR(255) NOT NULL,
    Data DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Local VARCHAR(255) DEFAULT NULL,
    UsuariosID INT NOT NULL,
    PRIMARY KEY (UsuariosLogsID),
    FOREIGN KEY (UsuariosID) REFERENCES Usuarios(UsuariosID) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -------------------------------------------------------------
--  Módulo licenciamento (prefixo lic_)
-- -------------------------------------------------------------

--  PLANOS
CREATE TABLE IF NOT EXISTS lic_Planos (
    PlanosID INT NOT NULL AUTO_INCREMENT,
    Nome ENUM('BASICO','PRO','ENTERPRISE') NOT NULL,
    Preco_Mensal DECIMAL(10, 2) NOT NULL,
    Descricao TEXT NULL,
    Activo TINYINT(1) NOT NULL DEFAULT 1,
    Criado_Em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (PlanosID),
    CONSTRAINT CHK_lic_Planos_Preco_Mensal CHECK (Preco_Mensal > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--  TIPOS_FATURACAO — referência imutável: mensal, trimestral, anual
CREATE TABLE IF NOT EXISTS lic_Tipos_faturacao (
    Tipos_FacturacaoID INT NOT NULL AUTO_INCREMENT,
    Nome ENUM('MENSAL','TRIMESTRAL','ANUAL') NOT NULL,
    Multiplicador SMALLINT NOT NULL,
    Desconto DECIMAL(5, 4) NOT NULL DEFAULT 0,
    PRIMARY KEY (Tipos_FacturacaoID),
    CONSTRAINT CHK_lic_Tipos_Faturacao_Multiplicador CHECK (Multiplicador > 0),
    CONSTRAINT CHK_lic_Tipos_Faturacao_Desconto CHECK (Desconto >= 0 AND Desconto < 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--  LICENCAS
CREATE TABLE IF NOT EXISTS lic_Licencas (
    LicencasID VARCHAR(12) NOT NULL,
    UsuariosID INT NOT NULL,
    PlanosID INT NOT NULL,
    Tipos_FacturacaoID INT NOT NULL,
    Numero_licenca VARCHAR(32) NOT NULL,
    Estado ENUM('ACTIVO','EXPIRANDO','EXPIRADO','CANCELADO') NOT NULL DEFAULT 'ACTIVO',
    Data_inicio DATE NOT NULL,
    Data_fim DATE NOT NULL,
    Criado_Em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (LicencasID),
    UNIQUE KEY UK_lic_Licencas_Numero_licenca (Numero_licenca),
    CONSTRAINT FK_lic_Licencas_Usuarios FOREIGN KEY (UsuariosID) REFERENCES Usuarios (UsuariosID) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT FK_lic_Licencas_Planos FOREIGN KEY (PlanosID) REFERENCES lic_Planos (PlanosID) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT FK_lic_Licencas_Tipos_Faturacao FOREIGN KEY (Tipos_FacturacaoID) REFERENCES lic_Tipos_faturacao (Tipos_FacturacaoID) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT CHK_lic_Licencas_Datas CHECK (Data_fim > Data_inicio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--  FUNCIONALIDADES — features listadas em cada plano
CREATE TABLE IF NOT EXISTS lic_Funcionalidades (
    FuncionalidadesID INT NOT NULL AUTO_INCREMENT,
    PlanosID INT NOT NULL,
    Descricao VARCHAR(120) NOT NULL,
    Ordem SMALLINT NOT NULL DEFAULT 0,
    PRIMARY KEY (FuncionalidadesID),
    CONSTRAINT FK_lic_Funcionalidades_Planos FOREIGN KEY (PlanosID) REFERENCES lic_Planos (PlanosID) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Views de consulta (ver também migrations/IAdmin_lic_views.sql)
CREATE OR REPLACE VIEW v_lic_licencas AS
SELECT
    l.LicencasID,
    TRIM(CONCAT(COALESCE(u.FirstName, ''), ' ', COALESCE(u.LastName, ''))) AS Utilizador,
    u.Email,
    p.Nome AS Plano,
    p.Preco_Mensal,
    tf.Nome AS Tipo_Faturacao,
    tf.Multiplicador,
    tf.Desconto,
    ROUND(p.Preco_Mensal * tf.Multiplicador * (1 - tf.Desconto), 2) AS Valor_Cobrado,
    l.Estado,
    l.Data_inicio,
    l.Data_fim,
    l.Criado_Em
FROM lic_Licencas l
INNER JOIN Usuarios u ON u.UsuariosID = l.UsuariosID
INNER JOIN lic_Planos p ON p.PlanosID = l.PlanosID
INNER JOIN lic_Tipos_faturacao tf ON tf.Tipos_FacturacaoID = l.Tipos_FacturacaoID;

CREATE OR REPLACE VIEW v_lic_receita_mensal AS
SELECT
    v.Plano,
    COUNT(*) AS Total_Licencas,
    SUM(v.Valor_Cobrado) AS Receita_Mensal
FROM v_lic_licencas v
WHERE v.Estado IN ('ACTIVO', 'EXPIRANDO')
GROUP BY v.Plano
ORDER BY Receita_Mensal DESC;

CREATE OR REPLACE VIEW v_lic_a_expirar AS
SELECT
    v.LicencasID,
    v.Utilizador,
    v.Email,
    v.Plano,
    v.Data_fim,
    DATEDIFF(v.Data_fim, CURDATE()) AS Dias_Restantes
FROM v_lic_licencas v
WHERE v.Estado IN ('ACTIVO', 'EXPIRANDO')
  AND v.Data_fim BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
ORDER BY v.Data_fim;

