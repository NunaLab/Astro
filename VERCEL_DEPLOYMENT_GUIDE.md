# Vercel Deployment Guide - Astro Ecosystem Monorepo

Este monorepo contiene 3 repositorios relacionados, cada uno con sus propios deployments de Vercel.

## Arquitectura de Deployment

```
Astro/ (Monorepo Git Root)
├── astro-core/         → No deployment (librería Rust)
├── astro-launchpad/    → 2 Vercel Projects
│   ├── apps/web/       → Vercel Project 1: astro-launchpad
│   └── backend/api-gateway-v2/ → Vercel Project 2: api-gateway-v2
└── astro-swap/
    └── frontend/       → Vercel Project 3: astro-swap-frontend
```

## 📋 Resumen de Proyectos Vercel

| Vercel Project | Git Repo | Root Directory | Framework | URL |
|----------------|----------|----------------|-----------|-----|
| `astro-launchpad` | astro-launchpad | `apps/web` | Next.js 15 | https://astro-launchpad-topaz.vercel.app |
| `api-gateway-v2` | astro-launchpad | `backend/api-gateway-v2` | Node.js | https://api-gateway-v2.vercel.app |
| `astro-swap-frontend` | (TBD) | `astro-swap/frontend` | Vite | (TBD) |

---

## 🚀 Configuración por Proyecto

### Proyecto 1: astro-launchpad (Frontend)

#### Vercel Dashboard Settings

```
Project Name: astro-launchpad
Framework Preset: Next.js
Root Directory: apps/web
Build Command: npx nx build web
Output Directory: .next
Install Command: pnpm install
Node Version: 18.x
```

#### Environment Variables

```bash
# Network
STELLAR_NETWORK=testnet
STELLAR_RPC_URL=https://soroban-testnet.stellar.org
STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2015

# Contracts
TOKEN_FACTORY_CONTRACT_ID=CXXX...
ASTRO_TOKEN_ADDRESS=CXXX...

# API
NEXT_PUBLIC_GRAPHQL_URL=https://api-gateway-v2.vercel.app/graphql

# Monitoring
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx
SENTRY_AUTH_TOKEN=sntrys_xxx
```

#### Settings → General

- ✅ **Include source files outside of the Root Directory in the Build Step**
  - Esto permite acceder a `packages/*` y `backend/*` desde `apps/web`

#### Settings → Git (Ignored Build Step)

Para solo deployar cuando cambia astro-launchpad:

```bash
npx nx-ignore web
```

O si prefieres usar Turborepo (ya instalado):

```bash
npx turbo-ignore web
```

---

### Proyecto 2: api-gateway-v2 (GraphQL Backend)

#### Vercel Dashboard Settings

```
Project Name: api-gateway-v2
Framework Preset: Other
Root Directory: backend/api-gateway-v2
Build Command: pnpm build
Output Directory: dist
Install Command: pnpm install
Node Version: 18.x
```

#### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...
REDIS_URL=redis://...

# Stellar
STELLAR_NETWORK=testnet
STELLAR_RPC_URL=https://soroban-testnet.stellar.org

# Contracts
TOKEN_FACTORY_CONTRACT_ID=CXXX...

# API
CORS_ORIGIN=https://astro-launchpad-topaz.vercel.app
```

#### Settings → General

- ✅ **Include source files outside of the Root Directory in the Build Step**

#### Settings → Git (Ignored Build Step)

```bash
npx turbo-ignore api-gateway-v2
```

---

### Proyecto 3: astro-swap-frontend (DEX Frontend)

#### Vercel Dashboard Settings

```
Project Name: astro-swap-frontend
Framework Preset: Vite
Root Directory: astro-swap/frontend
Build Command: npx nx build frontend
Output Directory: dist
Install Command: pnpm install
Node Version: 18.x
```

#### Environment Variables

```bash
# Network
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org

# Contracts
VITE_FACTORY_CONTRACT_ID=CXXX...
VITE_ROUTER_CONTRACT_ID=CXXX...

# Monitoring
VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
```

#### Settings → Git (Ignored Build Step)

```bash
npx nx-ignore frontend
```

---

## 🎯 Workflow de Deployment

### Escenario 1: Cambias `astro-core` (shared)

```bash
cd astro-core
# Hacer cambios en shared/
git tag v1.6.0
git push --tags

# Actualizar consumidores
cd ../astro-launchpad/contracts
cargo update -p astro-core-shared
cd ../../astro-swap/contracts
cargo update -p astro-core-shared

# Commit y push
git add .
git commit -m "chore(deps): update astro-core to v1.6.0"
git push
```

**Resultado en Vercel:**
- ✅ `astro-launchpad` → **REBUILD + DEPLOY**
- ✅ `api-gateway-v2` → **REBUILD + DEPLOY**
- ✅ `astro-swap-frontend` → **REBUILD + DEPLOY**

### Escenario 2: Cambias solo `astro-launchpad/apps/web`

```bash
cd astro-launchpad/apps/web
# Editar componente
git push
```

**Resultado en Vercel:**
- ✅ `astro-launchpad` → **REBUILD + DEPLOY**
- ⏭️ `api-gateway-v2` → **SKIP** (no afectado)
- ⏭️ `astro-swap-frontend` → **SKIP** (no afectado)

### Escenario 3: Cambias solo `astro-swap/contracts`

```bash
cd astro-swap/contracts
# Editar contrato Rust
git push
```

**Resultado en Vercel:**
- ⏭️ `astro-launchpad` → **SKIP**
- ⏭️ `api-gateway-v2` → **SKIP**
- ⏭️ `astro-swap-frontend` → **SKIP** (frontend no cambió)

---

## 🔧 Configuración de Monorepo con Nx

### Ventajas de Nx + Vercel

1. **Intelligent Caching**: Solo rebuilds lo que cambió
2. **Dependency Graph**: `nx graph` muestra dependencias visuales
3. **Affected Commands**: `nx affected:build` solo compila lo afectado
4. **Remote Caching**: Compartir builds entre CI y local (Nx Cloud)

### Archivos Clave

**`nx.json` (root):**
```json
{
  "targetDefaults": {
    "build": {
      "dependsOn": ["^build"],
      "cache": true
    }
  },
  "affected": {
    "defaultBase": "main"
  }
}
```

**`project.json` (cada proyecto):**
```json
{
  "name": "astro-launchpad",
  "implicitDependencies": ["astro-core"],
  "targets": {
    "build": {
      "executor": "nx:run-commands",
      "options": {
        "command": "turbo run build",
        "cwd": "astro-launchpad"
      }
    }
  }
}
```

---

## 🚨 Troubleshooting

### Error: "Could not find module in parent directories"

**Causa**: `Include source files outside Root Directory` no está habilitado.

**Solución**:
1. Ir a **Project Settings → General**
2. Expandir **Root Directory**
3. ✅ Activar **Include source files outside of the Root Directory in the Build Step**

### Error: "Build failed: command not found: nx"

**Causa**: Nx no está instalado en root.

**Solución**:
```bash
cd /Users/munay/dev/Astro
pnpm add -Dw nx @nx/workspace
git commit -m "chore: add nx"
git push
```

### Error: Vercel rebuilds TODO en cada push

**Causa**: No estás usando `nx-ignore` o `turbo-ignore`.

**Solución**:
1. Ir a **Project Settings → Git**
2. En **Ignored Build Step**, agregar:
   ```bash
   npx nx-ignore <project-name>
   ```

### Build lento en Vercel

**Causa**: No hay caching.

**Solución**:
1. Verificar que `nx.json` tenga `"cache": true`
2. Considerar Nx Cloud para remote caching:
   ```bash
   nx connect
   ```

---

## 📊 Comandos Útiles

### Local Development

```bash
# Build everything
make build

# Build only affected
make build-affected

# Visualizar dependency graph
make graph

# Start all dev servers
make dev

# Sync astro-core versions
make sync-deps
```

### Verificar qué se va a deployar

```bash
# Ver qué proyectos están afectados
nx affected:build --base=origin/main --dry-run

# Ver el graph de afectados
nx affected:graph --base=origin/main
```

### Manual deployment via Vercel API

```bash
# astro-launchpad
curl -X POST "https://api.vercel.com/v13/deployments" \
  -H "Authorization: Bearer $VERCEL_TOKEN" \
  -d '{"name":"astro-launchpad","gitSource":{"repoId":1104872053,"ref":"main"}}'

# Verificar status
curl -H "Authorization: Bearer $VERCEL_TOKEN" \
  "https://api.vercel.com/v6/deployments?projectId=prj_mmcv6JicsAxUBbltv3PIzGDlRJAQ&limit=1"
```

---

## 🎓 Best Practices 2026

1. ✅ **Un proyecto Vercel por app deployable**
2. ✅ **Todos apuntan al mismo Git repo**
3. ✅ **Usa `nx-ignore` en Ignored Build Step**
4. ✅ **Habilita "Include source files outside Root Directory"**
5. ✅ **Define env vars en cada proyecto** (no las compartas)
6. ✅ **Usa Nx para intelligent builds**
7. ✅ **Verifica `nx affected:build` antes de push**

---

## 📚 Referencias

- [Vercel Monorepo Docs](https://vercel.com/docs/monorepos)
- [Deploying Nx to Vercel](https://vercel.com/docs/monorepos/nx)
- [Turborepo + Vercel](https://vercel.com/docs/monorepos/turborepo)
- [Nx Documentation](https://nx.dev)

---

## ✅ Checklist de Setup

- [x] Crear `package.json` en root
- [x] Crear `pnpm-workspace.yaml`
- [x] Instalar Nx: `pnpm add -Dw nx @nx/workspace`
- [x] Crear `nx.json` con configuración
- [x] Crear `project.json` para cada repo
- [x] Crear `Makefile` con comandos Nx
- [ ] Configurar cada Vercel project con Root Directory correcto
- [ ] Agregar `nx-ignore` a cada Ignored Build Step
- [ ] Habilitar "Include source files outside Root Directory"
- [ ] Probar deployment local: `make build`
- [ ] Probar affected: `nx affected:build --base=main`
- [ ] Push a main y verificar Vercel deployments

---

**¿Listo para producción?** Corre `make verify` para validar todo el ecosistema.
