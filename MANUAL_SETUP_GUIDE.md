# 🔧 Manual Setup Guide - Final Steps

**Current Status:** Smart contracts deployed ✅ | Vercel env vars configured ✅ | Root directory fixed ✅

**Missing:** Database (Supabase) + Cache (Vercel KV)

---

## PASO 1: Crear Base de Datos Supabase (5 minutos)

### 1.1 Ir a Supabase
1. Abre tu navegador
2. Ve a: **https://supabase.com**
3. Login con tu cuenta (o crea una gratis)

### 1.2 Crear Proyecto
1. Click en "New Project"
2. Configuración:
   - **Name:** `astro-testnet`
   - **Database Password:** *(genera uno fuerte o usa: `astro_prod_2026_secure`)*
   - **Region:** `US East (N. Virginia)` (más cercano a Vercel)
   - **Pricing Plan:** Free
3. Click "Create new project"
4. **Espera 2-3 minutos** mientras se crea la base de datos

### 1.3 Copiar Connection Strings
1. Una vez creado, ve a: **Settings** (menú izquierdo) > **Database**
2. Busca la sección **Connection String**
3. Copia estas DOS URLs:

**Pooled Connection (para production):**
```
postgresql://postgres.[PROJECT_REF]:[YOUR_PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

**Direct Connection (para migraciones):**
```
postgresql://postgres.[PROJECT_REF]:[YOUR_PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
```

### 1.4 Guardar en archivo temporal
Crea un archivo temporal para copiar estos valores:

```bash
# /tmp/db-credentials.txt
DATABASE_URL="<PEGA_POOLED_CONNECTION_AQUI>"
DIRECT_DATABASE_URL="<PEGA_DIRECT_CONNECTION_AQUI>"
```

---

## PASO 2: Crear Vercel KV (3 minutos)

### 2.1 Ir a Vercel Dashboard
1. Ve a: **https://vercel.com/nunalabs-projects**
2. Login si es necesario

### 2.2 Crear KV Database
1. En el menú superior, click en **Storage**
2. Click en **Create Database**
3. Selecciona **KV** (Redis compatible)
4. Configuración:
   - **Database Name:** `astro-cache`
   - **Region:** `Washington, D.C., USA (iad1)` (mismo que tus deployments)
5. Click **Create**

### 2.3 Copiar Credentials
1. Una vez creado, ve a la pestaña **`.env.local`**
2. Copia estos dos valores:

```bash
KV_REST_API_URL="https://..."
KV_REST_API_TOKEN="AXj..."
```

### 2.4 Guardar en el mismo archivo temporal
Agrega al archivo `/tmp/db-credentials.txt`:

```bash
KV_REST_API_URL="<PEGA_URL_AQUI>"
KV_REST_API_TOKEN="<PEGA_TOKEN_AQUI>"
```

---

## PASO 3: Enviarme las Credenciales

Una vez tengas el archivo `/tmp/db-credentials.txt` completo con los 4 valores:

**Opción A: Copiar y pegar aquí**
```
Simplemente pega el contenido del archivo en el chat
```

**Opción B: Verificar que el archivo existe**
```bash
cat /tmp/db-credentials.txt
```

Luego copia el output y pégalo aquí.

---

## ✅ Checklist

- [ ] Supabase proyecto creado
- [ ] DATABASE_URL copiado
- [ ] DIRECT_DATABASE_URL copiado
- [ ] Vercel KV creado
- [ ] KV_REST_API_URL copiado
- [ ] KV_REST_API_TOKEN copiado
- [ ] Credenciales guardadas en /tmp/db-credentials.txt
- [ ] Credenciales enviadas a Claude

---

## 🔄 Qué Pasará Después

Una vez me des las credenciales, yo automáticamente:

1. ✅ Agregaré las env vars a Vercel (3 proyectos)
2. ✅ Ejecutaré las migraciones de Prisma
3. ✅ Redeployaré todos los servicios
4. ✅ Configuraré Railway indexer
5. ✅ Ejecutaré tests end-to-end
6. ✅ Te daré un reporte completo del sistema funcionando

**Tiempo estimado:** ~15 minutos una vez tenga las credenciales

---

## 🆘 Problemas Comunes

**Supabase tarda mucho en crear el proyecto:**
- Es normal, puede tomar 2-5 minutos

**No veo las connection strings:**
- Ve a Settings > Database
- Busca "Connection string"
- Asegúrate de copiar AMBAS (pooled y direct)

**Vercel KV no aparece en Storage:**
- Verifica que estás en el team correcto (nunalabs-projects)
- Si no ves Storage, intenta: https://vercel.com/nunalabs-projects/stores

---

**Estado actual:**
- ✅ Contratos deployados en testnet
- ✅ Environment variables básicas configuradas
- ✅ Admin API Key generado
- ⏸️ Esperando DATABASE_URL y KV credentials

**Siguiente:** Pégame las 4 credenciales cuando las tengas listas!
