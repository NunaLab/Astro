# ⚡ Crear Database - 2 Minutos

## Opción 1: Vercel Postgres (Recomendado - Automático)

### Paso 1: Crear Database (30 segundos)

1. Ir a: https://vercel.com/nunalabs-projects/api-gateway-v2/stores
2. Click "Create Database"
3. Seleccionar "Postgres"
4. Name: `astro-launchpad-db`
5. Region: `Washington D.C., USA (iad1)`
6. Click "Create"

### Paso 2: Conectar al Proyecto (10 segundos)

1. En la página de la database
2. Tab "Settings"
3. Buscar "Connected Projects"
4. Click "Connect Project"
5. Seleccionar `api-gateway-v2`
6. Click "Connect"

### Paso 3: Auto-configurado ✅

**Vercel configura automáticamente estas variables**:

- `POSTGRES_URL` (pooled)
- `POSTGRES_URL_NON_POOLING` (direct)
- `POSTGRES_PRISMA_URL` (prisma compatible)

### Paso 4: Actualizar código para usar nuevas variables (yo lo hago)

Solo necesito que me digas: **"Database creada"** y yo actualizo el código.

---

## Opción 2: Neon (Si prefieres external)

### Paso 1: Crear cuenta

1. Ir a: https://console.neon.tech/signup
2. Sign up con GitHub (1 click)

### Paso 2: Crear proyecto

1. Click "Create Project"
2. Name: `astro-launchpad`
3. Region: `US East (Ohio)`
4. Click "Create Project"

### Paso 3: Copiar Connection String

1. En el dashboard del proyecto
2. Buscar "Connection string"
3. Copiar el string completo (empieza con `postgresql://`)

### Paso 4: Pasarme el string

Envíame el connection string y yo lo configuro en Vercel.

---

## ⚡ Recomendación

**Usa Opción 1 (Vercel Postgres)**:

- ✅ Integración automática con el proyecto
- ✅ Variables de entorno auto-configuradas
- ✅ Optimizado para Vercel (0 latency extra)
- ✅ Free tier generoso (256MB, 60 horas compute)
- ✅ Backups automáticos

Solo toma **1 minuto** y yo hago el resto.

---

## 🚀 Una vez creada...

Yo me encargo de:

1. ✅ Actualizar el código para usar las nuevas variables
2. ✅ Ejecutar las migrations de Prisma
3. ✅ Redeploy del API
4. ✅ Verificar health = 100%
5. ✅ Testing completo

**Tu parte**: 1 minuto **Mi parte**: 5 minutos **Resultado**: Sistema 100%
funcional ✅
