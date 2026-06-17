# iEscola — Projecto gerado pelo scaffold

Arquitectura multi-tenant com BD primária `IEscolaUser` e tenants `IEscola_<NIF>`.

## Setup

1. **MySQL** — executar scripts na ordem:
   ```bash
   mysql -u root -p < backend/src/Modulos/ICore/Database/DbCreateDatabase1.sql
   mysql -u root -p < backend/src/Modulos/ICore/Database/DbSeed1.sql
   ```

2. **Variáveis de ambiente**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Instalar e arrancar**
   ```bash
   npm run install:all
   npm run dev
   ```

- Backend: http://localhost:3000
- Frontend: http://localhost:5173/admin/login

## Utilizadores de teste (senha: `123456`)

| Email | userMaster | Licença |
|-------|------------|---------|
| assoft@outlook.pt | sim | — |
| com.licenca@isoft.local | não | vigente |
| sem.licenca@isoft.local | não | sem licença |

## Documentação

Ver `docs/ARQUITETURA-IESCOLA.md` no repositório fonte ou copiar para este projecto.

Gerado por `docs/scaffold-iescola.mjs`.
