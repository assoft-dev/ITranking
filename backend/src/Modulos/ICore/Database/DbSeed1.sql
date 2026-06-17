
-- Inserção de permissões iniciais (Admin e Padrão)
INSERT INTO Permissoes (
    Description,
    Empresa, EmpresaNovo, EmpresaGuardar, EmpresaConsultas, EmpresaApagar,
    Clientes, ClientesNovo, ClientesGuardar, ClientesConsultas, ClientesApagar, ClientesReport,
    Fornecedores, FornecedoresNovo, FornecedoresGuardar, FornecedoresConsultas, FornecedoresApagar,
    Usuarios, UsuariosNovo, UsuariosGuardar, UsuariosConsultas, UsuariosApagar, UsuariosReport, UsuariosLogs,
    Grupo, GruposNovo, GruposGuardar, GruposConsultas, GruposApagar,
    Permissoess,
    Categorias, CategoriasNovo, CategoriasGuardar, CategoriasConsultas, CategoriasApagar,
    Produtos, ProdutosNovo, ProdutosGuardar, ProdutosConsultas, ProdutosApagar, ProdutosReport, ProdutosEstornos, ProdutosInsencoes,
    ProdutosArmazem, ProdutosArmazemNovo, ProdutosArmazemGuardar, ProdutosArmazemConsultas, ProdutosArmazemApagar,
    ProdutosAuditoria, ProdutosAuditoriaApagar, ProdutosAuditoriaReport,
    Backup, BackupManual, BackupAutomatico,
    Caixas, CaixasNovo, CaixasGuardar, CaixasConsultas, CaixasApagar, CaixasHistoricos, CaixasReport,
    Dashboards, DashboardClientes, DashboardProdutos, DashboardUsuarios, DashboardVendas,
    Tela_Operacoes, Tela_Operacoes_f7, Tela_Operacoes_clientes, Tela_Operacoes_produtos, Tela_Operacoes_reemprimir
) VALUES
-- Admin (tudo ligado)
('Admin', 
  1,1,1,1,1,
  1,1,1,1,1,1,
  1,1,1,1,1,
  1,1,1,1,1,1,1,
  1,1,1,1,1,
  1,
  1,1,1,1,1,
  1,1,1,1,1,1,1,1,
  1,1,1,1,1,
  1,1,1,
  1,1,1,
  1,1,1,1,1,1,1,
  1,1,1,1,1,
  1,1,1,1,1
),
-- Padrão (menos permissões)
('Padrao',
  1,0,0,1,0,      -- Empresa: consultar só
  1,0,0,1,0,0,    -- Clientes: consultar
  0,0,0,0,0,      -- Fornecedores: nada
  1,0,0,1,0,0,1,  -- Usuarios: visualizar, logs
  0,0,0,0,0,      -- Grupo: nada
  0,               -- Permissoess
  1,0,0,1,0,      -- Categorias: consultar
  1,0,0,1,0,1,0,0,  -- Produtos: consultar, report; Estornos/Isenções off
  1,0,0,1,0,      -- ProdutosArmazem: consultar
  0,0,0,          -- ProdutosAuditoria
  0,0,0,          -- Backup
  1,0,0,1,0,0,0,  -- Caixas: consultar
  1,1,1,1,1,      -- Dashboards ligados
  0,0,0,0,0);     -- Tela_operacoes desligadas

-- Garantir valores conhecidos para uso nos GRUPOS
-- Supondo PermissionID 1 e 2 respectivo Admin e Padrao
INSERT INTO Grupos (Descricao, Comentario, Detalhes, PermissionID) VALUES
('Administradores', 'Grupo com todas as permissões', 'Acesso total ao sistema', 1),
('Padrao', 'Grupo padrão do sistema', 'Permissões básicas', 2),
('Cliente', 'Grupo de clientes', 'Permissões de clientes', 2);

INSERT INTO Empresa (
    Referencias, NIF, Regime, ComercioType, Moeda, FiscalYear, FacturacaoType,
    Telemovel, Rua, Email, RegiaoLocal, Regiao, QrGererected, Estado
) VALUES
('M.C.ALBINO, LDA', '5000732761', 'EXCLUSAO', 'COMERCIOGERAL', 'AOA', 'Ano2026', 'SAFT_AO', '939368736', 'SAO PEDRO', 'SUPORTE@ASINFROPREST.COM', 'LUANDA', 'ANGOLA', 1, 1);

-- Utilizadores: vários com o mesmo NIF (1 empresa : N utilizadores)
INSERT INTO Usuarios (
    FirstName, LastName, Senha, Email, Data, Estado, ImagemURL, GruposID, NIF, userMaster, DataCriacao, DataInicio, DataTermino, LicenceEstado
) VALUES
('ALBERTO', 'SAPATO', 'e10adc3949ba59abbe56e057f20f883e', 'assoft@outlook.pt', NOW(), 'ACTIVO', NULL, 2, '5000732761', 1, NOW(), DATE(CONCAT(YEAR(CURDATE()), '-01-01')), TIMESTAMP(CONCAT(YEAR(CURDATE()), '-12-31 23:59:59')), 'ACTVO'),
('DONATO', 'CORREIA', 'e10adc3949ba59abbe56e057f20f883e', 'donato@gmail.com', NOW(), 'ACTIVO', NULL, 2, '5000732761', 1, NOW(), DATE(CONCAT(YEAR(CURDATE()), '-01-01')), TIMESTAMP(CONCAT(YEAR(CURDATE()), '-12-31 23:59:59')), 'ACTVO'),
('TESTE', 'SEM_LICENCA', 'e10adc3949ba59abbe56e057f20f883e', 'sem.licenca@isoft.local', NOW(), 'ACTIVO', NULL, 2, '5000732761', 0, NOW(), DATE(CONCAT(YEAR(CURDATE()), '-01-01')), TIMESTAMP(CONCAT(YEAR(CURDATE()), '-12-31 23:59:59')), 'ACTVO'),
('TESTE', 'COM_LICENCA', 'e10adc3949ba59abbe56e057f20f883e', 'com.licenca@isoft.local', NOW(), 'ACTIVO', NULL, 2, '5000732761', 0, NOW(), DATE(CONCAT(YEAR(CURDATE()), '-01-01')), TIMESTAMP(CONCAT(YEAR(CURDATE()), '-12-31 23:59:59')), 'ACTVO');

-- Planos e tipos de faturação (módulo licenciamento)
INSERT INTO lic_Planos (Nome, Preco_Mensal, Descricao, Activo)
SELECT 'BASICO', 15000.00, 'Plano básico de teste', 1
WHERE NOT EXISTS (SELECT 1 FROM lic_Planos WHERE Nome = 'BASICO' LIMIT 1);

INSERT INTO lic_Tipos_faturacao (Nome, Multiplicador, Desconto)
SELECT 'MENSAL', 1, 0
WHERE NOT EXISTS (SELECT 1 FROM lic_Tipos_faturacao WHERE Nome = 'MENSAL' LIMIT 1);

-- Licenças de exemplo para utilizadores de teste
INSERT INTO lic_Licencas (
    LicencasID, UsuariosID, PlanosID, Tipos_FacturacaoID, Numero_licenca, Estado, Data_inicio, Data_fim
) VALUES
(
    'LIC-0001',
    (SELECT UsuariosID FROM Usuarios WHERE Email = 'assoft@outlook.pt' LIMIT 1),
    (SELECT PlanosID FROM lic_Planos WHERE Nome = 'BASICO' LIMIT 1),
    (SELECT Tipos_FacturacaoID FROM lic_Tipos_faturacao WHERE Nome = 'MENSAL' LIMIT 1),
    'LIC-SEED-001', 'ACTIVO',
    DATE(CONCAT(YEAR(CURDATE()), '-01-01')),
    DATE(CONCAT(YEAR(CURDATE()), '-12-31'))
),
(
    'LIC-0002',
    (SELECT UsuariosID FROM Usuarios WHERE Email = 'donato@gmail.com' LIMIT 1),
    (SELECT PlanosID FROM lic_Planos WHERE Nome = 'BASICO' LIMIT 1),
    (SELECT Tipos_FacturacaoID FROM lic_Tipos_faturacao WHERE Nome = 'MENSAL' LIMIT 1),
    'LIC-SEED-002', 'ACTIVO',
    DATE(CONCAT(YEAR(CURDATE()), '-01-01')),
    DATE(CONCAT(YEAR(CURDATE()), '-12-31'))
),
(
    'LIC-0003',
    (SELECT UsuariosID FROM Usuarios WHERE Email = 'com.licenca@isoft.local' LIMIT 1),
    (SELECT PlanosID FROM lic_Planos WHERE Nome = 'BASICO' LIMIT 1),
    (SELECT Tipos_FacturacaoID FROM lic_Tipos_faturacao WHERE Nome = 'MENSAL' LIMIT 1),
    'LIC-SEED-003', 'ACTIVO',
    DATE(CONCAT(YEAR(CURDATE()), '-01-01')),
    DATE(CONCAT(YEAR(CURDATE()), '-12-31'))
);

