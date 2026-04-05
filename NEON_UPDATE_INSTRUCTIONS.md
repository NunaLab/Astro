# Neon Database - Manual Update in Vercel

**Date**: 2026-04-06 **Status**: ✅ Local migrations complete, Vercel update
pending

---

## What's Done

✅ Neon PostgreSQL database created ✅ Prisma migrations applied successfully ✅
Database connection verified locally ✅ Credentials saved in memory +
`.env.neon`

---

## Update DATABASE_URL in Vercel (2 minutes)

### Step 1: Open Vercel Settings

URL opened automatically, or go to:
https://vercel.com/nunalabs-projects/api-gateway-v2/settings/environment-variables

### Step 2: Find DATABASE_URL

- Look for existing `DATABASE_URL` variable
- Click **Edit** (pencil icon)

### Step 3: Replace Value

**Old value** (Supabase - broken):

```
postgresql://postgres.labldncxergymabwcpah:wankaroots@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

**New value** (Neon - working):

```
postgresql://neondb_owner:npg_No17gmxkGatV@ep-ancient-cherry-amujixd5-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require
```

### Step 4: Environment Selection

Make sure it's applied to:

- ✅ Production
- ✅ Preview
- ⬜ Development (optional)

### Step 5: Save

Click **Save** button

---

## Step 6: Redeploy API Gateway

### Option A: Auto-redeploy (Recommended)

Vercel will ask: **"Redeploy to apply changes?"**

- Click **"Redeploy"**
- Wait 2-3 minutes

### Option B: Manual redeploy

Go to: https://vercel.com/nunalabs-projects/api-gateway-v2/deployments

Click **"Redeploy"** on latest deployment

---

## Verify (After Redeploy)

```bash
curl https://api-gateway-v2-nunalabs-projects.vercel.app/health
```

**Expected response**:

```json
{
  "status": "healthy",
  "timestamp": "2026-04-06T...",
  "database": {
    "connected": true
  },
  "cache": {
    "available": true,
    "type": "vercel-kv"
  }
}
```

✅ If `database.connected: true` → Success! ❌ If still `false` → Check
deployment logs

---

## Neon Dashboard

View your database at: https://console.neon.tech/app/projects/

- **Host**: ep-ancient-cherry-amujixd5-pooler.c-5.us-east-1.aws.neon.tech
- **Database**: neondb
- **Region**: US East 1 (AWS)

---

## Troubleshooting

### If health check still fails:

1. **Check deployment logs**:

   ```
   https://vercel.com/nunalabs-projects/api-gateway-v2/deployments
   ```

2. **Verify env var updated**:
   - Go back to Environment Variables
   - Confirm DATABASE_URL shows new value (starts with `ep-ancient-cherry...`)

3. **Force new deployment**:
   - Make small change to code (add comment)
   - Push to GitHub
   - Vercel auto-deploys

---

## Database Schema

Already applied to Neon:

- ✅ Tokens, Pools, Users, Transactions
- ✅ Swaps, Liquidity Events
- ✅ Fee collections and stats
- ✅ Admin events, Graduation events
- ✅ All indexes and relations

No further migrations needed!
