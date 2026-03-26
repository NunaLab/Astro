# Guía de Deployment - Astro Ecosystem

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           ASTRO ECOSYSTEM                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────┐              ┌─────────────────────┐               │
│  │   ASTRO LAUNCHPAD   │              │     ASTRO SWAP      │               │
│  │   (Token Factory)   │              │       (DEX)         │               │
│  ├─────────────────────┤              ├─────────────────────┤               │
│  │  Frontend (3000)    │              │  Frontend (3001)    │               │
│  │  Next.js 15         │              │  React + Vite       │               │
│  │  Vercel             │              │  Vercel             │               │
│  ├─────────────────────┤              ├─────────────────────┤               │
│  │  API (4000)         │              │  Indexer (4001)     │               │
│  │  Apollo GraphQL     │              │  Express.js         │               │
│  │  Vercel Serverless  │              │  Railway/Render     │               │
│  ├─────────────────────┤              ├─────────────────────┤               │
│  │  Indexer            │              │  PostgreSQL         │               │
│  │  Event Listener     │              │  Redis              │               │
│  ├─────────────────────┤              └─────────────────────┘               │
│  │  PostgreSQL (5433)  │                                                    │
│  │  Redis (6380)       │                                                    │
│  └─────────────────────┘                                                    │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                        STELLAR NETWORK (Soroban)                        ││
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  ││
│  │  │ SAC Factory  │  │   Router     │  │   Bridge     │                  ││
│  │  │ (Launchpad)  │──│   (DEX)      │──│ (Integration)│                  ││
│  │  └──────────────┘  └──────────────┘  └──────────────┘                  ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                          ASTRO CORE (Shared)                            ││
│  │  Treasury | Locker | Staking | Fee Distributor | Shared Types          ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Crear Repositorios en GitHub

### Paso 1: Crear repos en GitHub UI
1. Ve a https://github.com/new
2. Crea los siguientes repositorios:
   - `astro-launchpad` (público o privado)
   - `astro-swap` (público o privado)

### Paso 2: Conectar los repositorios locales

```bash
# Astro Launchpad
cd /Users/munay/dev/Astro/astro-launchpad
git remote set-url origin https://github.com/TU_USUARIO/astro-launchpad.git
git push -u origin main

# Astro Swap
cd /Users/munay/dev/Astro/astro-swap
git remote add origin https://github.com/TU_USUARIO/astro-swap.git
git push -u origin main
```

---

## 2. Deployment con Docker (Local/VPS)

### Astro Launchpad
```bash
cd /Users/munay/dev/Astro/astro-launchpad

# Copiar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# Iniciar todos los servicios
docker-compose up -d

# Ver logs
docker-compose logs -f

# Servicios disponibles:
# - Frontend: http://localhost:3000
# - API GraphQL: http://localhost:4000
# - Adminer (DB Admin): http://localhost:8080
```

### Astro Swap
```bash
cd /Users/munay/dev/Astro/astro-swap

# Copiar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# Iniciar todos los servicios
docker-compose up -d

# Servicios disponibles:
# - Frontend: http://localhost:3001
# - Indexer API: http://localhost:4001
```

---

## 3. Deployment a Vercel (Producción)

### Paso 1: Conectar GitHub a Vercel

1. Ve a https://vercel.com/new
2. Importa el repositorio `astro-launchpad`
3. Vercel detectará automáticamente Next.js

### Paso 2: Configurar Variables de Entorno en Vercel

#### Para Astro Launchpad:
```
STELLAR_NETWORK=testnet
STELLAR_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_API_URL=https://tu-api.vercel.app/graphql
NEXT_PUBLIC_NETWORK=testnet
DATABASE_URL=prisma://...  (Prisma Accelerate)
```

#### Para Astro Swap:
```
VITE_STELLAR_NETWORK=testnet
VITE_FACTORY_CONTRACT_ID=CXXXX...
VITE_ROUTER_CONTRACT_ID=CXXXX...
VITE_INDEXER_API_URL=https://tu-indexer.railway.app
```

### Paso 3: Deploy

Vercel desplegará automáticamente en cada push a `main`.

**URLs generadas:**
- Launchpad: `https://astro-launchpad-xxx.vercel.app`
- Swap: `https://astro-swap-xxx.vercel.app`

---

## 4. Backend Services (Railway/Render)

### API Gateway (Astro Launchpad)
```bash
# Railway
railway login
railway init
railway up

# O usando Dockerfile
railway link
railway deploy
```

### Indexer (Astro Swap)
```bash
cd astro-swap/indexer
railway init
railway up
```

### Base de Datos
- **PostgreSQL**: Railway, Supabase, o Neon
- **Redis**: Upstash o Railway

---

## 5. Contratos Soroban (Stellar)

### Deploy a Testnet
```bash
# Astro Launchpad contracts
cd astro-launchpad/contracts/sac-factory
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/sac_factory.wasm \
  --network testnet \
  --source YOUR_SECRET_KEY

# Astro Swap contracts
cd astro-swap
make deploy NETWORK=testnet
```

### Guardar Contract IDs
Después del deploy, guarda los Contract IDs en las variables de entorno.

---

## 6. Flujo Completo de Producción

```
┌────────────────────────────────────────────────────────────────────┐
│                      FLUJO DE DEPLOYMENT                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  1. DESARROLLO LOCAL                                               │
│     └─> docker-compose up -d                                       │
│                                                                    │
│  2. PUSH A GITHUB                                                  │
│     └─> git push origin main                                       │
│                                                                    │
│  3. VERCEL AUTO-DEPLOY                                             │
│     ├─> Build Next.js/Vite                                         │
│     ├─> Deploy to CDN                                              │
│     └─> Generate URL: https://xxx.vercel.app                       │
│                                                                    │
│  4. BACKEND DEPLOY (Railway)                                       │
│     ├─> Build API/Indexer                                          │
│     ├─> Deploy containers                                          │
│     └─> Connect to PostgreSQL/Redis                                │
│                                                                    │
│  5. STELLAR CONTRACTS                                              │
│     └─> stellar contract deploy --network mainnet                  │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## 7. Comandos Útiles

### Docker
```bash
# Ver estado de containers
docker-compose ps

# Ver logs de un servicio
docker-compose logs -f api

# Reconstruir después de cambios
docker-compose up -d --build

# Limpiar todo
docker-compose down -v
```

### Stellar
```bash
# Ver balance
stellar account balance --address GXXXX

# Invocar contrato
stellar contract invoke \
  --id CXXXX \
  --network testnet \
  --source SXXXX \
  -- get_token_info --token CXXXX
```

### Base de Datos
```bash
# Migrar DB
pnpm db:migrate

# Seed inicial
pnpm db:seed

# Abrir Prisma Studio
pnpm db:studio
```

---

## 8. Configuración de Dominio Personalizado

### En Vercel:
1. Settings → Domains
2. Add domain: `launchpad.tudominio.com`
3. Configurar DNS en tu proveedor:
   ```
   CNAME launchpad.tudominio.com → cname.vercel-dns.com
   ```

### Para API:
1. Usar dominio personalizado en Railway
2. Actualizar `NEXT_PUBLIC_API_URL` en Vercel

---

## 9. Monitoreo

### Logs
- **Vercel**: Dashboard → Logs
- **Railway**: Dashboard → Logs
- **Docker**: `docker-compose logs -f`

### Métricas
- Prometheus endpoints en `/metrics`
- Grafana para visualización

---

## 10. Checklist de Producción

- [ ] Variables de entorno configuradas
- [ ] Base de datos migrada
- [ ] Contratos desplegados en mainnet
- [ ] SSL/HTTPS configurado
- [ ] Dominio personalizado
- [ ] Monitoreo activo
- [ ] Backups de DB configurados
- [ ] Rate limiting habilitado
- [ ] CORS configurado correctamente

---

## Soporte

- **GitHub Issues**: Para reportar bugs
- **Discord**: Para soporte de comunidad
- **Documentación**: `/docs` en cada repositorio
