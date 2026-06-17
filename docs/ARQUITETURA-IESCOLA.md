# Arquitetura iEscola — Especificação Técnica

Documento de referência para o stack **Backend + Frontend** multi-tenant com licenciamento, JWT, Socket.IO e bases de dados `IEscolaUser` (primária) e `IEscola_<NIF>` (tenant).

Para gerar um projecto novo com esta arquitectura:

```bash
node docs/scaffold-iescola.mjs --out C:/Projects/meu-iescola
cd C:/Projects/meu-iescola
npm run install:all
# Configurar backend/.env e frontend/.env
npm run dev
```

---

## 1. Visão geral

```mermaid
flowchart TB
  subgraph primary [IEscolaUser]
    U[Usuarios]
    G[Grupos]
    P[Permissoes]
    E[Empresa]
    L[lic_Licencas]
  end

  subgraph tenant [IEscola_NIF]
    T[TenantMeta]
  end

  FE[Frontend_React_Vite]
  BE[Backend_Express_ICore]

  FE -->|POST_login_Basic_JWT| BE
  BE --> primary
  BE -->|ExecutarDb_primeiro_login| tenant
  FE -->|Socket_data_changed| BE
```

| Camada | Tecnologia |
|--------|------------|
| Backend runtime | Node.js ESM, TypeScript, tsx |
| HTTP | Express 5 |
| Base de dados | MySQL 8+ via mysql2 (pool primário + pool tenant) |
| Auth | JWT access + refresh httpOnly, HTTP Basic no login, CSRF, HMAC mobile |
| Tempo real | Socket.IO (mesma porta HTTP) |
| Jobs | node-cron (estados de licenças) |
| Frontend | React 19, TypeScript, Vite 7, React Router 7 |
| UI | Ant Design 6, Lucide React |
| HTTP cliente | Axios |
| Estado | React Context (Auth, Theme, Sidebar) |

---

## 2. Bases de dados

### 2.1 Primária — `IEscolaUser`

Criada manualmente ou via `DbCreateDatabase1.sql`. Contém dados **globais** (sem isolamento por NIF):

| Tabela | Descrição |
|--------|-----------|
| `Permissoes` | Matriz de flags por módulo |
| `Grupos` | Grupos com `PermissionID` |
| `Usuarios` | Credenciais, NIF, `userMaster`, estado de licença |
| `Empresa` | Dados fiscais das empresas clientes |
| `lic_Planos` | Planos de subscrição |
| `lic_Tipos_faturacao` | Mensal, anual, etc. |
| `lic_Licencas` | Licenças por utilizador |
| `lic_Funcionalidades` | Funcionalidades por plano |
| `TableMigration` | Controlo de migrações SQL |

**Pool:** `Dbconnection1.ts` → variável `DB_NAME=IEscolaUser`

### 2.2 Tenant — `IEscola_<NIF>`

Criada automaticamente no **primeiro login** (`UsuariosRepository.ExecutarDb`):

1. `CREATE DATABASE IF NOT EXISTS IEscola_<NIF>`
2. Executa scripts bootstrap (mínimo: `DbCreateDatabase2.sql`, `DbSeed2.sql`)
3. Grava estrutura de uploads e segredo HMAC do tenant

**Pool:** `tenantPool.ts` → `getTenantPool(databaseName)` (cache + migrações em background)

**JWT:** claim `databaseNif` = nome completo do schema (`IEscola_500012345LA001`)

### 2.3 Nomenclatura

| Constante | Valor |
|-----------|-------|
| `TENANT_DB_PREFIX` | `IEscola_` |
| Regex tenant | `^IEscola_[a-zA-Z0-9]{1,64}$` |
| BD secundária default | `IEscola` (`DB_NAME_2`) |

---

## 3. Estrutura backend

```
backend/src/Modulos/
├── ICore/
│   ├── server.ts              # Entry point
│   ├── Auth/                  # JWT, cookies, Basic, rate limit, HMAC
│   ├── config/databaseEnv.ts
│   ├── Database/
│   │   ├── Dbconnection1.ts   # Pool primário
│   │   ├── tenantPool.ts      # Pool por tenant
│   │   ├── migrationRunner.ts
│   │   ├── DbCreateDatabase1.sql
│   │   ├── DbCreateDatabase2.sql  # Tenant mínimo
│   │   ├── DbSeed1.sql
│   │   └── migrations/
│   ├── Helps/                 # tenantDb, uploads, mailer, hash
│   ├── Realtime/              # socket.ts, mutationEvents.ts
│   └── Security/              # helmet, CSRF, SQL guard
└── IAdmin/
    ├── Controllers/           # Usuarios, Grupos, Permissoes, Empresa, Lic*
    ├── Repositorios/
    ├── Modelos/
    ├── Routes/
    └── Jobs/licEstadosScheduler.ts
```

### 3.1 Rotas API mínimas

| Prefixo | Serviço |
|---------|---------|
| `POST /api/usuarios/login` | Login (Basic + email/senha) |
| `POST /api/usuarios/refresh` | Renovar access token |
| `POST /api/usuarios/logout` | Terminar sessão |
| `/api/usuarios/*` | CRUD utilizadores |
| `/api/grupos/*` | CRUD grupos |
| `/api/permissoes/*` | CRUD permissões |
| `/api/empresas/*` | CRUD empresa (BD primária) |
| `/api/lic-planos/*` | Planos |
| `/api/lic-tipos-faturacao/*` | Tipos faturação |
| `/api/lic-licencas/*` | Licenças |
| `/api/lic-funcionalidades/*` | Funcionalidades |
| `/api/security/csrf` | Token CSRF |

---

## 4. Autenticação

### 4.1 Fluxo de login

```
Cliente → POST /api/usuarios/login
  Headers: Authorization: Basic <LOGIN_BASIC_USER_1:PASSWORD>
  Body: { email, senha }

Servidor:
  1. basicLoginMiddleware valida Basic Auth
  2. BuscarParaLogin na BD primária (join Grupos + Permissoes)
  3. Se não userMaster → temLicencaVigente(usuariosId)
  4. ExecutarDb(NIF) → garante tenant IEscola_<NIF>
  5. issueAuthTokens → JWT + refresh cookie + CSRF cookie
  6. Resposta com Permissoes do grupo
```

### 4.2 JWT

| Claim | Uso |
|-------|-----|
| `UsuariosID` | ID do utilizador |
| `databaseNif` | Nome do schema tenant |
| `userMaster` | Acesso à consola `/admin` |
| `NIF` | NIF da empresa |

**Web:** `Authorization: Bearer <token>` + cookie refresh + `X-CSRF-Token` em mutações.

**Mobile:** JWT + assinatura HMAC (`HMAC_SECRET_DEFAULT` / segredo por tenant).

### 4.3 Middleware

- `authMiddleware` — valida JWT, define `req.auth` e `req.tenantDatabaseName`
- `getTenantPoolForRequest(req)` — pool MySQL do tenant para rotas que precisem (futuro IComercial)

---

## 5. Licenciamento

### 5.1 Tabelas (BD primária)

- `lic_Planos` — nome, preço mensal, descrição
- `lic_Tipos_faturacao` — mensal, trimestral, anual
- `lic_Licencas` — utilizador, plano, datas, estado
- `lic_Funcionalidades` — features por plano

### 5.2 Validação no login

```typescript
// Excepto userMaster:
await licRepo.temLicencaVigente(usuariosId);
// Estado IN ('ACTIVO','EXPIRANDO') AND Data_fim >= CURDATE()
```

### 5.3 Cron automático

| Variável | Default | Descrição |
|----------|---------|-----------|
| `LIC_ESTADOS_CRON_ENABLED` | `true` | Activar scheduler |
| `LIC_ESTADOS_CRON_EXPR` | `0 6 * * *` | Expressão cron |
| `LIC_ESTADOS_CRON_TZ` | `Africa/Luanda` | Timezone |
| `LIC_CRON_SECRET` | — | Header `X-Cron-Secret` para endpoint manual |

Endpoint manual: `POST /api/lic-licencas/atualizar-estados`

### 5.4 Utilizadores de teste (DbSeed1.sql)

| Email | Senha (MD5 de `123456`) | userMaster | Licença |
|-------|-------------------------|------------|---------|
| `assoft@outlook.pt` | `e10adc3949ba59abbe56e057f20f883e` | sim | — |
| `donato@outlook.pt` | idem | não | vigente |
| `luciano@outlook.pt` | idem | não | sem licença |

---

## 6. Socket.IO

Partilha o servidor HTTP (`PORT`, default 3000). Sem variável `SOCKET_PORT` separada.

### 6.1 Handshake

```javascript
io.connect(apiOrigin, { auth: { token: accessToken } });
```

### 6.2 Salas

| Sala | Quem entra |
|------|------------|
| `tenant:<nif>` | Utilizadores do tenant |
| `admin:global` | `userMaster` |

### 6.3 Evento `data:changed`

Emitido após POST/PUT/PATCH/DELETE com status 2xx:

```json
{
  "method": "POST",
  "path": "/api/usuarios",
  "resource": "usuarios",
  "timestamp": "2026-06-17T10:00:00.000Z",
  "sourceSocketId": "abc123"
}
```

Frontend envia header `x-socket-id` em mutações para ignorar eco próprio.

---

## 7. Variáveis de ambiente

### 7.1 Backend (`backend/.env`)

```env
NODE_ENV=development
PORT=3000
HOST=0.0.0.0

# MySQL
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=IEscolaUser
DB_NAME_2=IEscola
DB_POOL_LIMIT=10

# Produção (opcional — sobrepõe DB_* quando NODE_ENV=production)
# DB_PROD_HOST=
# DB_PROD_PORT=
# DB_PROD_USER=
# DB_PROD_PASSWORD=
# DB_PROD_NAME=IEscolaUser
# DB_PROD_NAME_2=IEscola

# JWT
JWT_SECRET=dev-jwt-secret-change-me
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=dev-refresh-secret-change-me
REFRESH_TOKEN_EXPIRES_IN=7d

# Login Basic (POST /usuarios/login)
LOGIN_BASIC_USER_1=isoft
LOGIN_BASIC_PASSWORD_1=changeme

# CORS (vírgulas para múltiplas origens; omitir = reflect origin)
# CORS_ORIGIN=http://localhost:5173

# Rate limits
# API_RATE_WINDOW_MS=60000
# API_RATE_MAX_PER_WINDOW=300
# LOGIN_RATE_WINDOW_MS=900000
# LOGIN_RATE_MAX_PER_WINDOW=10

# Segurança
# SECURITY_CSRF_DISABLED=true   # só dev — nunca produção
# WEB_TRUSTED_IPS=127.0.0.1
HMAC_SECRET_DEFAULT=change-me-hmac

# Licenças cron
LIC_ESTADOS_CRON_ENABLED=true
LIC_ESTADOS_CRON_EXPR=0 6 * * *
LIC_ESTADOS_CRON_TZ=Africa/Luanda
# LIC_CRON_SECRET=

# Uploads
# UPLOAD_DIR=

# SMTP (opcional)
# SMTP_HOST=
# SMTP_PORT=587
# SMTP_USER=
# SMTP_PASS=
# APP_PUBLIC_URL=http://localhost:5173
```

### 7.2 Frontend (`frontend/.env`)

```env
VITE_API_URL_DEV=http://localhost:3000/api
VITE_API_URL_PROD=https://api.exemplo.com/api

VITE_LOGIN_BASIC_USER=isoft
VITE_LOGIN_BASIC_PASSWORD=changeme
```

Socket.IO usa a mesma origem da API **sem** `/api` (ex.: `http://localhost:3000`).

---

## 8. Estrutura frontend (modular)

```
frontend/src/
├── main.tsx
├── core/                         # Infraestrutura partilhada
│   ├── api.ts
│   ├── authService.ts
│   ├── socket.ts
│   ├── tokenStorage.ts
│   ├── userServices.ts
│   ├── realtimeBus.ts
│   ├── resolveImagemSrc.ts
│   ├── ValidateHelps.ts
│   ├── hooks/
│   │   ├── useTheme.ts
│   │   └── useRealtimeResource.ts
│   └── context/
│       ├── AuthContext.tsx
│       ├── ThemeContext.tsx
│       └── SidebarContext.tsx
├── modulos/
│   └── IAdmin/
│       ├── modelos/              # Tipos TS (ex-DbModels1)
│       ├── servicos/             # Chamadas API
│       ├── componentes/          # Tables, Modals, forms
│       ├── layout/
│       │   └── AppLayoutAdmin.tsx
│       └── paginas/
│           ├── entrar/
│           ├── usuarios/
│           ├── grupos/
│           ├── permissoes/
│           ├── empresa/
│           └── licencas/
└── app/routes/
    ├── routes.tsx
    └── adminProtectedRoutes.tsx
```

### Aliases TypeScript / Vite

| Alias | Caminho |
|-------|---------|
| `@core/*` | `src/core/*` |
| `@IAdmin/*` | `src/modulos/IAdmin/*` |

### Rotas web mínimas

| Rota | Página |
|------|--------|
| `/admin/login` | Login consola admin |
| `/admin` | Dashboard |
| `/admin/usuarios` | Utilizadores |
| `/admin/grupos` | Grupos |
| `/admin/permissoes` | Permissões |
| `/admin/empresa-clientes` | Empresas |
| `/admin/licencas` | Licenças |

---

## 9. Setup MySQL (primeira vez)

```sql
-- 1. Executar no MySQL:
SOURCE backend/src/Modulos/ICore/Database/DbCreateDatabase1.sql;
SOURCE backend/src/Modulos/ICore/Database/DbSeed1.sql;
```

O tenant `IEscola_<NIF>` é criado automaticamente no primeiro login de cada NIF.

Migrações incrementais: colocar ficheiros `.sql` em `ICore/Database/migrations/`:
- Prefixo `IAdmin_` → só BD primária
- Outros → só tenants

---

## 10. Extensão futura

Para adicionar módulos ao projecto gerado:

1. Copiar pasta `backend/src/Modulos/IComercial` (ou IRH, ILogistica) do repositório fonte
2. Registar routers em `ICore/server.ts`
3. Adicionar scripts SQL ao `TENANT_BOOTSTRAP_SCRIPTS` em `UsuariosRepository.ts`
4. Criar `frontend/src/modulos/IComercial/` com `paginas/`, `servicos/`, `modelos/`
5. Adicionar alias `@IComercial/*` no `vite.config.ts`

O script `scripts/sync-mobile-shared.mjs` do repositório fonte pode servir de referência para sincronizar tipos entre web e mobile.

---

## 11. Referências no repositório fonte

| Tema | Ficheiro |
|------|----------|
| Servidor | `backend/src/Modulos/ICore/server.ts` |
| Tenant naming | `backend/src/Modulos/ICore/Helps/tenantDatabaseName.ts` |
| Login | `backend/src/Modulos/IAdmin/Controllers/UsuariosControllers.ts` |
| Provisionamento DB | `backend/src/Modulos/IAdmin/Repositorios/UsuariosRepository.ts` |
| Sockets | `backend/src/Modulos/ICore/Realtime/socket.ts` |
| API cliente | `frontend/src/app/shared/services/Helps/api.ts` |
| Ebook arquitectura | `docs/ebook/arquitetura/multi-tenant.html` |
