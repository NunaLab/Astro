# Resumen Ejecutivo - Configuración de Producción Testnet

## Fecha: 2026-04-05

## ✅ COMPLETADO

### 1. Limpieza de Vercel

- ✅ Eliminados 6 proyectos ajenos:
  - `ton-miniapp-bolivia`
  - `mini-app`
  - `dist`
  - `nuna-curate-web`
  - `qenti-fi-web`
  - `nahui-gallery-frontend`

### 2. Configuración Actualizada

- ✅ vercel.json de astro-launchpad con URLs correctas de producción
- ✅ Node version estandarizado (20.11.0)
- ✅ Package.json con engines requirement
- ✅ .env de api-gateway-v2 actualizado con:
  - Contratos más recientes (marzo 2026)
  - CORS con URLs de producción
  - Security settings (GraphQL playground off)

### 3. Código Pusheado

- ✅ Commit en astro-launchpad: `c7822e9`
- ✅ Commit en root: `be12281`
- ✅ Pusheado a GitHub: https://github.com/nunalabs/astro-launchpad

### 4. Documentación Creada

- ✅ `PRODUCTION_CONFIG.md` - Configuración unificada
- ✅ `DEPLOYMENT_INSTRUCTIONS.md` - Instrucciones paso a paso
- ✅ `VERCEL_CLEANUP_SUMMARY.md` - Resumen de limpieza
- ✅ Script: `configure-vercel-env.sh`

## ⏳ PENDIENTE (ACCIÓN MANUAL REQUERIDA)

### Paso 1: Configurar Variables de Entorno

**Ir a**:
https://vercel.com/nunalabs-projects/api-gateway-v2/settings/environment-variables

Agregar estas variables para **Production** (copiar/pegar):

```
DATABASE_URL=postgresql://postgres:wankaroots@db.labldncxergymabwcpah.supabase.co:5432/postgres

DIRECT_DATABASE_URL=postgresql://postgres:wankaroots@db.labldncxergymabwcpah.supabase.co:5432/postgres

UPSTASH_REDIS_REST_URL=https://leading-goshawk-32655.upstash.io

UPSTASH_REDIS_REST_TOKEN=AX-PAAIncDI4M2YzMzhhODc3Yzg0YTA1OWM3OGNjZGJiYmVkMWQyZnAyMzI2NTU

KV_REST_API_URL=https://leading-goshawk-32655.upstash.io

KV_REST_API_TOKEN=AX-PAAIncDI4M2YzMzhhODc3Yzg0YTA1OWM3OGNjZGJiYmVkMWQyZnAyMzI2NTU

STELLAR_NETWORK=testnet

STELLAR_RPC_URL=https://soroban-testnet.stellar.org

STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2015

TOKEN_FACTORY_CONTRACT_ID=CCQ4IMTQR3PIXQBLEZPFFUEPGMSHUE5AAD2CB6PXBOVR5G3EQKGTHUPD

DEX_FACTORY_CONTRACT_ID=CCIWIAARHLGLOXFZZJZVA42JWJRB3UCB25S6K6462SM27L5YNODDS2TW

DEX_ROUTER_CONTRACT_ID=CDDAPQKLLP2WMH2LJELHM4E5NTZ7KEVEFV5GFE7EIPTUVD4K4YUUZQQV

DEX_BRIDGE_CONTRACT_ID=CC5XKGMINSIETOQU664ZJQXTZCJYA2KJFUV34UDEVRJNSMQOPKFEHWGM

DEX_STAKING_CONTRACT_ID=CD7TGTMPW4TZAGC6AYEHCK4SMVHP6NC4X4UGTK242GEAXHPPOKWSILG4

XLM_SAC_ADDRESS=CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC

ADMIN_API_KEY=astro-protocol-admin-secure-key-2026-production-testnet-v1

CORS_ORIGIN=https://astro-launchpad-topaz.vercel.app,https://web-nunalabs-projects.vercel.app,https://frontend-two-eta-66.vercel.app,https://astro-swap-nunalabs-projects.vercel.app

GRAPHQL_INTROSPECTION=false

GRAPHQL_PLAYGROUND=false

GRAPHQL_DEPTH_LIMIT=10

GRAPHQL_COMPLEXITY_LIMIT=5000

RATE_LIMIT_WINDOW_MS=60000

RATE_LIMIT_MAX_REQUESTS=100

RATE_LIMIT_MAX=100

LOG_LEVEL=info

LOG_PRETTY=false

NODE_ENV=production
```

### Paso 2: Redeploy Proyectos

1. **api-gateway-v2** (DESPUÉS de configurar env vars):
   - https://vercel.com/nunalabs-projects/api-gateway-v2
   - Click último deployment → "Redeploy"

2. **astro-launchpad**:
   - https://vercel.com/nunalabs-projects/astro-launchpad
   - Click "Deployments" → "Redeploy" del último deployment
   - Esto aplicará las nuevas URLs del vercel.json

### Paso 3: Verificar

```bash
# Health check
curl https://api-gateway-v2-nunalabs-projects.vercel.app/health

# GraphQL check
curl -X POST https://api-gateway-v2-nunalabs-projects.vercel.app/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ __typename }"}'
```

## 📊 URLs de Producción (Testnet)

| Servicio           | URL                                                         | Status            |
| ------------------ | ----------------------------------------------------------- | ----------------- |
| Launchpad Frontend | https://astro-launchpad-topaz.vercel.app                    | ⏳ Needs redeploy |
| AstroSwap DEX      | https://frontend-two-eta-66.vercel.app                      | ✅ Ready          |
| API Gateway        | https://api-gateway-v2-nunalabs-projects.vercel.app         | ⏳ Needs env vars |
| GraphQL            | https://api-gateway-v2-nunalabs-projects.vercel.app/graphql | ⏳ Needs env vars |

## 🎯 Resultado Esperado

Después de completar los pasos pendientes:

1. ✅ API Gateway responde en `/health`
2. ✅ GraphQL endpoint funciona
3. ✅ Frontends conectan a API correctamente
4. ✅ CORS permite requests de frontends
5. ✅ Sistema completo funcional para usuarios reales en testnet

## 🔧 Servicios Externos Configurados

- **Database**: Supabase (postgres @ db.labldncxergymabwcpah.supabase.co)
- **Redis**: Upstash (leading-goshawk-32655.upstash.io)
- **Blockchain**: Stellar Testnet (soroban-testnet.stellar.org)

## 📝 Archivos Modificados

```
Astro/
├── .gitignore (actualizado)
├── astro-launchpad/
│   ├── vercel.json (URLs de producción)
│   └── backend/api-gateway-v2/
│       ├── .gitignore (archivos sensibles)
│       ├── .node-version (20.11.0)
│       ├── package.json (engines)
│       ├── .env (local - no commiteado)
│       └── configure-vercel-env.sh (script)
└── [Documentación generada]
```

## ⏱️ Tiempo Estimado para Completar

- Configurar env vars: 5-10 minutos
- Redeploy proyectos: 2-5 minutos
- Verificación: 2-3 minutos
- **Total: ~15-20 minutos**

## 🚨 IMPORTANTE

- Las variables de entorno contienen credentials reales pero son para testnet
- CORS está configurado solo para los dominios de Vercel oficiales
- GraphQL introspection está DESHABILITADO en producción (seguridad)
- Node version 20.11.0 es requerida (ya configurada en .node-version)

---

**Status**: Configuración lista. Solo faltan acciones manuales en Vercel
Dashboard. **Next**: Seguir instrucciones en `DEPLOYMENT_INSTRUCTIONS.md`
