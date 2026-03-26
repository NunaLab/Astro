# Astro Ecosystem - Monorepo

> **Código profesional, escalable, mantenible, robusto y fluido - top mundial**

Monorepo unificado que contiene la suite completa de Astro Protocol en Stellar/Soroban:
- **astro-core**: Infraestructura compartida (contracts, math, types)
- **astro-launchpad**: Token launchpad con bonding curves
- **astro-swap**: DEX AMM para trading

## 🚀 Quick Start

```bash
# Instalar dependencias
pnpm install

# Build todo el ecosistema
make build

# Visualizar dependency graph
make graph

# Start dev servers (todos en paralelo)
make dev

# Run tests
make test
```

## 📊 Arquitectura del Monorepo

```
Astro/ (Monorepo Root)
├── astro-core/                 # ← SOURCE OF TRUTH (v1.5.0)
│   ├── contracts/shared/       # Math, types, errors (CANONICAL)
│   ├── contracts/treasury/
│   ├── contracts/fee-distributor/
│   ├── contracts/staking/
│   └── contracts/locker/
│
├── astro-launchpad/            # ← CONSUMER (Turborepo + pnpm)
│   ├── apps/web/               # Next.js 15 + React 19
│   ├── backend/
│   │   ├── api-gateway-v2/     # Apollo GraphQL API
│   │   ├── indexer/            # Blockchain event indexer
│   │   └── shared/             # Prisma schema
│   ├── contracts/
│   │   ├── sac-factory/        # Token factory + bonding curve
│   │   └── amm-pair/           # AMM pair para tokens graduados
│   └── packages/               # Shared UI/types
│
└── astro-swap/                 # ← CONSUMER (Make + pnpm)
    ├── contracts/
    │   ├── factory/            # Pair factory
    │   ├── pair/               # AMM pool (x*y=k)
    │   ├── router/             # Swap routing
    │   ├── staking/            # LP staking
    │   ├── aggregator/         # Multi-DEX aggregation
    │   └── bridge/             # Cross-chain bridge
    ├── sdk/                    # TypeScript SDK
    ├── frontend/               # Vite + React frontend
    └── indexer/                # DEX event indexer
```

## 🎯 Gestión del Monorepo con Nx

Este monorepo usa **Nx** para:
- ✅ **Intelligent Caching**: Solo rebuilds lo que cambió
- ✅ **Dependency Graph**: Visualización de dependencias
- ✅ **Affected Commands**: Solo compila/testea proyectos afectados
- ✅ **Parallel Execution**: Ejecuta tareas en paralelo

### Comandos Nx

```bash
# Listar todos los proyectos
pnpm exec nx show projects

# Ver dependency graph (abre navegador)
pnpm exec nx graph

# Build solo proyectos afectados por cambios
pnpm exec nx affected --target=build

# Test solo proyectos afectados
pnpm exec nx affected --target=test

# Ver info de un proyecto específico
pnpm exec nx show project astro-core

# Build un proyecto específico
pnpm exec nx run astro-core:build
```

## 🛠️ Makefile Commands

El Makefile unifica todos los comandos del ecosistema:

### Build Commands

```bash
make build              # Build todo el ecosistema (Nx-orchestrated)
make build-core         # Build solo astro-core
make build-launchpad    # Build solo astro-launchpad
make build-swap         # Build solo astro-swap
make build-affected     # Build solo proyectos afectados
```

### Test Commands

```bash
make test               # Run all tests
make test-core          # Test solo astro-core
make test-launchpad     # Test solo astro-launchpad
make test-swap          # Test solo astro-swap
make test-affected      # Test solo afectados
```

### Development

```bash
make dev                # Start all dev servers (parallel)
make dev-launchpad      # Start launchpad dev server
make dev-swap           # Start swap frontend dev server
make watch              # Watch mode para todo (parallel)
```

### Maintenance

```bash
make sync-deps          # Sync astro-core version across consumers
make update-deps        # Update all dependencies
make fmt                # Format all code (Rust + TypeScript)
make lint               # Lint all projects
make clean              # Clean build artifacts
make clean-deep         # Deep clean (removes node_modules)
```

### Visualization

```bash
make graph              # Generate dependency graph (opens browser)
make graph-file         # Generate graph as PNG/SVG/PDF
```

### Database (Launchpad)

```bash
make db-migrate         # Run Prisma migrations
make db-studio          # Open Prisma Studio
```

### Deployment

```bash
make deploy-testnet     # Deploy all contracts to testnet
```

### Verification

```bash
make verify             # Full verification (build + test + lint)
make verify-affected    # Verify only affected projects
```

## 📦 Dependency Flow

```
astro-core v1.5.0 (CANONICAL)
    │
    ├──> astro-launchpad (consumer)
    │    └── All contracts depend on astro-core-shared
    │
    └──> astro-swap (consumer)
         └── All contracts depend on astro-core-shared
```

### Actualizar astro-core

Cuando haces cambios en `astro-core/contracts/shared/`:

```bash
# 1. Tag nueva versión en astro-core
cd astro-core
git tag v1.6.0
git push --tags

# 2. Sincronizar consumidores (automático)
cd ..
make sync-deps

# 3. Verificar builds
make build

# 4. Commit y push
git add .
git commit -m "chore(deps): update astro-core to v1.6.0"
git push
```

El script `sync-deps` automáticamente:
- ✅ Detecta latest tag de astro-core
- ✅ Actualiza todos los `Cargo.toml` de consumers
- ✅ Ejecuta `cargo update -p astro-core-shared`
- ✅ Actualiza `VERSIONS.md`

## 🚢 Vercel Deployment

Cada proyecto deployable tiene su propio Vercel project:

| Vercel Project | Repo | Root Directory | URL |
|----------------|------|----------------|-----|
| `astro-launchpad` | astro-launchpad | `apps/web` | https://astro-launchpad-topaz.vercel.app |
| `api-gateway-v2` | astro-launchpad | `backend/api-gateway-v2` | https://api-gateway-v2.vercel.app |
| `astro-swap-frontend` | astro-swap | `frontend` | (TBD) |

### Configuración Vercel (Cada Proyecto)

**Build Command:**
```bash
npx nx build <project-name>
```

**Ignored Build Step (Settings → Git):**
```bash
npx nx-ignore <project-name>
```

Esto hace que Vercel solo rebuilds cuando ese proyecto específico cambió.

Ver [VERCEL_DEPLOYMENT_GUIDE.md](VERCEL_DEPLOYMENT_GUIDE.md) para configuración completa.

## 🗂️ Estructura de Archivos

```
Astro/
├── .claude/                    # Claude Code configuration
│   ├── agents/                 # Specialized agents
│   ├── commands/               # Slash commands
│   └── skills/                 # Reusable skills
│
├── scripts/                    # Build/deployment scripts
│   ├── sync-core-version.sh   # Sync astro-core versions
│   └── generate-graph.sh      # Generate dependency graph
│
├── docs/                       # Documentation
│   ├── nx-graph.json           # Nx dependency graph
│   └── dependency-graph.png   # Visual graph
│
├── astro-core/                 # Rust contracts (source of truth)
├── astro-launchpad/            # Next.js monorepo
├── astro-swap/                 # DEX contracts + frontend
│
├── package.json                # Root package.json
├── pnpm-workspace.yaml         # pnpm workspace config
├── nx.json                     # Nx configuration
├── Makefile                    # Unified commands
├── CLAUDE.md                   # Claude Code instructions
├── VERCEL_DEPLOYMENT_GUIDE.md  # Vercel setup guide
├── VERSIONS.md                 # Version management
└── README.md                   # This file
```

## 🔧 Tech Stack

| Layer | Technology |
|-------|------------|
| **Monorepo** | Nx + pnpm workspaces |
| **Frontend** | Next.js 15, Vite, React 19, TailwindCSS |
| **Backend** | Apollo Server, GraphQL, Prisma, PostgreSQL |
| **Blockchain** | Stellar/Soroban (Rust), Protocol 25 |
| **Build** | Turborepo (launchpad), Make (swap), Nx (orchestration) |
| **Testing** | Vitest, Jest, Cargo test |
| **CI/CD** | Nx affected, Vercel auto-deploy |

## 🎓 Workflow Recomendado

### 1. Setup Inicial

```bash
# Clonar repo
git clone <repo-url>
cd Astro

# Instalar dependencias
pnpm install

# Verificar que todo funciona
make verify
```

### 2. Desarrollo Diario

```bash
# Start dev servers
make dev

# En otra terminal, run tests en watch mode
cd astro-launchpad && pnpm test:watch
```

### 3. Antes de Hacer PR

```bash
# Ver qué proyectos están afectados
pnpm exec nx affected:graph

# Build solo afectados
make build-affected

# Test solo afectados
make test-affected

# Lint
make lint

# Verificar todo
make verify
```

### 4. Actualizar astro-core

```bash
# Hacer cambios en astro-core
cd astro-core/contracts/shared
# ... editar archivos ...

# Tag y sync
cd ../..
git tag v1.6.0
git push --tags
make sync-deps

# Verificar
make build
make test
```

## 📋 Checklist Pre-Production

- [ ] `make verify` pasa sin errores
- [ ] `make test` tiene >90% coverage en contracts
- [ ] `make lint` no tiene warnings
- [ ] Todos los Vercel projects configurados correctamente
- [ ] Environment variables en Vercel actualizadas
- [ ] `nx-ignore` configurado en cada Vercel project
- [ ] Contracts deployed a testnet
- [ ] Database migrations aplicadas
- [ ] `/primetime` ejecutado y pasó

## 🐛 Troubleshooting

### Error: "command not found: nx"

```bash
# Usar pnpm exec
pnpm exec nx <command>

# O instalar globalmente (opcional)
pnpm add -g nx
```

### Error: "Cannot find module"

```bash
# Reinstalar dependencias
pnpm install

# Si persiste, deep clean
make clean-deep
pnpm install
```

### Vercel rebuilds todo en cada push

Verificar que `nx-ignore` esté configurado en **Settings → Git → Ignored Build Step**:

```bash
npx nx-ignore <project-name>
```

### Builds lentos

Nx cachea builds. Verificar:

```bash
# Ver cache stats
pnpm exec nx reset

# Rebuild con cache
make build
```

## 📚 Documentación Adicional

- [CLAUDE.md](CLAUDE.md) - Claude Code configuration
- [VERCEL_DEPLOYMENT_GUIDE.md](VERCEL_DEPLOYMENT_GUIDE.md) - Vercel setup completo
- [VERSIONS.md](VERSIONS.md) - Version management
- [CONTRACT_PATTERNS.md](CONTRACT_PATTERNS.md) - Soroban contract patterns
- [CODING_STANDARDS.md](CODING_STANDARDS.md) - Code conventions
- [astro-launchpad/.claude/CLAUDE.md](astro-launchpad/.claude/CLAUDE.md) - Launchpad docs
- [astro-swap/CLAUDE.md](astro-swap/CLAUDE.md) - Swap docs

## 🤝 Contributing

1. **Branch naming**: `feature/`, `fix/`, `refactor/`
2. **Commits**: Conventional commits (sin Co-Authored-By)
3. **PRs**: Required para main
4. **Tests**: Required para nuevas features
5. **Run `make verify`**: Antes de PR

## 📊 Project Stats

```bash
# Ver todos los proyectos
pnpm exec nx show projects

# Ver dependency graph
make graph

# Ver qué cambió desde main
pnpm exec nx affected:graph --base=main
```

## 🎯 Próximos Pasos

1. ✅ Nx + Makefile configurado
2. ✅ Scripts de sincronización creados
3. ✅ Vercel deployment guide completo
4. [ ] Configurar Vercel projects con `nx-ignore`
5. [ ] Setup Nx Cloud para remote caching (opcional)
6. [ ] CI/CD con GitHub Actions usando Nx affected
7. [ ] Agregar pre-commit hooks con husky + lint-staged

---

**¿Listo para producción?** Run `make verify` 🚀
