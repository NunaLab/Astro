# ☑️ Checklist de Deployment - Astro Protocol (Testnet Production)

## 📋 Pasos Rápidos

### ✅ Fase 1: Preparación (COMPLETADO)

- [x] Limpiar proyectos ajenos de Vercel
- [x] Actualizar configuraciones locales
- [x] Push código a GitHub
- [x] Crear documentación

### ⏳ Fase 2: Configuración Vercel (TÚ)

#### 2.1 Configurar Variables de Entorno

- [ ] Abrir:
      https://vercel.com/nunalabs-projects/api-gateway-v2/settings/environment-variables
- [ ] Click "Add New" → "Environment Variable"
- [ ] Copiar y pegar las 28 variables desde `RESUMEN_EJECUTIVO.md`
- [ ] Asegurar que todas estén en "Production" environment
- [ ] Click "Save"

**Tip**: Usa el archivo `RESUMEN_EJECUTIVO.md` - tiene todas las variables
listas para copiar/pegar.

#### 2.2 Redeploy api-gateway-v2

- [ ] Ir a: https://vercel.com/nunalabs-projects/api-gateway-v2
- [ ] Click en "Deployments"
- [ ] Click en el último deployment
- [ ] Click "Redeploy" (botón arriba a la derecha)
- [ ] Esperar ~2-3 minutos

#### 2.3 Redeploy astro-launchpad

- [ ] Ir a: https://vercel.com/nunalabs-projects/astro-launchpad
- [ ] Click "Redeploy" del último deployment
- [ ] Esperar ~1-2 minutos

### 🧪 Fase 3: Verificación (TÚ)

#### 3.1 API Gateway Health Check

```bash
curl https://api-gateway-v2-nunalabs-projects.vercel.app/health
```

**Esperado**: `{"status":"ok"}` o similar

- [ ] Health endpoint responde correctamente

#### 3.2 GraphQL Endpoint

```bash
curl -X POST https://api-gateway-v2-nunalabs-projects.vercel.app/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ __typename }"}'
```

**Esperado**: `{"data":{"__typename":"Query"}}`

- [ ] GraphQL responde correctamente

#### 3.3 Frontend Loading

- [ ] Abrir: https://astro-launchpad-topaz.vercel.app
- [ ] La página carga sin errores
- [ ] Abrir DevTools (F12) → Network tab
- [ ] Hacer refresh (F5)
- [ ] Buscar requests a `api-gateway-v2-nunalabs-projects.vercel.app`
- [ ] Verificar que responses son 200 OK (no 401, 403, 404, 500)

#### 3.4 CORS Verification

- [ ] En DevTools Console, NO hay errores de CORS
- [ ] Buscar: "Access-Control-Allow-Origin" en Network tab
- [ ] Verificar que headers están presentes

### 🚀 Fase 4: Testing End-to-End (OPCIONAL pero RECOMENDADO)

#### 4.1 Test Launchpad

- [ ] Conectar wallet (Freighter en testnet)
- [ ] Navegar a "Create Token"
- [ ] Intentar crear un token de prueba
- [ ] Verificar que la transacción se procesa

#### 4.2 Test DEX

- [ ] Abrir: https://frontend-two-eta-66.vercel.app
- [ ] Conectar wallet
- [ ] Verificar que pools cargan
- [ ] Intentar swap pequeño (si hay liquidez)

## 🎯 Estado Final Esperado

Cuando todo esté completo:

```
✅ api-gateway-v2        → Health OK, GraphQL funcionando
✅ astro-launchpad       → Carga, conecta a API
✅ frontend (astro-swap) → Carga, muestra pools
✅ CORS                  → Sin errores
✅ Database              → Conectada (Supabase)
✅ Redis                 → Conectado (Upstash)
✅ Contratos             → Addresses correctos (testnet)
```

## ⚠️ Troubleshooting Rápido

### Si api-gateway-v2 NO funciona:

1. Ir a: https://vercel.com/nunalabs-projects/api-gateway-v2
2. Click último deployment
3. Click "View Function Logs"
4. Buscar errores en rojo
5. Verificar que env vars están configuradas

### Si frontend NO carga:

1. Abrir DevTools Console
2. Buscar errores en rojo
3. Si dice "CORS error" → verificar CORS_ORIGIN en api-gateway-v2
4. Si dice "Network error" → verificar que API está up

### Si GraphQL devuelve error:

1. Verificar que `GRAPHQL_INTROSPECTION=false` está configurado
2. Verificar que `GRAPHQL_PLAYGROUND=false` está configurado
3. Verificar DATABASE_URL es accesible

## 📊 Información Rápida

### URLs

- API: https://api-gateway-v2-nunalabs-projects.vercel.app
- Launchpad: https://astro-launchpad-topaz.vercel.app
- DEX: https://frontend-two-eta-66.vercel.app

### Credenciales (Testnet - Seguras)

- Database: Supabase (configurado)
- Redis: Upstash (configurado)
- Network: Stellar Testnet

### Contratos (Testnet)

- Token Factory: `CCQ4IMTQR3PIXQBLEZPFFUEPGMSHUE5AAD2CB6PXBOVR5G3EQKGTHUPD`
- DEX Router: `CDDAPQKLLP2WMH2LJELHM4E5NTZ7KEVEFV5GFE7EIPTUVD4K4YUUZQQV`

---

**Tiempo estimado**: 15-20 minutos **Última actualización**: 2026-04-05
