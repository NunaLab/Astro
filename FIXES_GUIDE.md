# Prisma Audit - Quick Fix Guide

This guide provides copy-paste ready fixes for the critical issues identified in the audit.

## 1. Fix Raw SQL Soft-Delete Filters (HIGH PRIORITY)

**File:** `/Users/munay/dev/Astro/astro-launchpad/backend/api-gateway-v2/src/graphql/resolvers/index.ts`

### Fix 1.1: Leaderboard TRADERS Query (Line 493-514)

**BEFORE:**
```typescript
const results: any[] = await context.prisma.$queryRaw`
  SELECT
    t."from" as address,
    COUNT(*) as trades_count,
    COALESCE(SUM(CAST(NULLIF(t.amount, '') AS DECIMAL)), 0) as total_volume,
    COALESCE(SUM(
      CASE
        WHEN t.type = 'TOKEN_BOUGHT' THEN -CAST(NULLIF(t.amount, '') AS DECIMAL)
        WHEN t.type = 'TOKEN_SOLD' THEN CAST(NULLIF(t.amount, '') AS DECIMAL)
        ELSE 0
      END
    ), 0) as profit_loss
  FROM "Transaction" t
  WHERE
    t.type IN ('TOKEN_BOUGHT', 'TOKEN_SOLD')
    AND t.status = 'SUCCESS'
    AND t.timestamp >= ${startTime}
  GROUP BY t."from"
  HAVING COALESCE(SUM(CAST(NULLIF(t.amount, '') AS DECIMAL)), 0) > 0
  ORDER BY total_volume DESC
  LIMIT ${limit}
`
```

**AFTER:**
```typescript
const results: any[] = await context.prisma.$queryRaw`
  SELECT
    t."from" as address,
    COUNT(*) as trades_count,
    COALESCE(SUM(CAST(NULLIF(t.amount, '') AS DECIMAL)), 0) as total_volume,
    COALESCE(SUM(
      CASE
        WHEN t.type = 'TOKEN_BOUGHT' THEN -CAST(NULLIF(t.amount, '') AS DECIMAL)
        WHEN t.type = 'TOKEN_SOLD' THEN CAST(NULLIF(t.amount, '') AS DECIMAL)
        ELSE 0
      END
    ), 0) as profit_loss
  FROM "Transaction" t
  WHERE
    t.type IN ('TOKEN_BOUGHT', 'TOKEN_SOLD')
    AND t.status = 'SUCCESS'
    AND t.timestamp >= ${startTime}
    AND t."tokenAddress" NOT IN (
      SELECT address FROM "Token" WHERE "deletedAt" IS NOT NULL
    )
  GROUP BY t."from"
  HAVING COALESCE(SUM(CAST(NULLIF(t.amount, '') AS DECIMAL)), 0) > 0
  ORDER BY total_volume DESC
  LIMIT ${limit}
`
```

### Fix 1.2: Leaderboard CREATORS Query (Line 558-568)

**BEFORE:**
```typescript
const results: any[] = await context.prisma.$queryRaw`
  SELECT
    t.creator as address,
    COUNT(*) as tokens_created,
    COALESCE(SUM(CAST(NULLIF(t."volume24h", '') AS DECIMAL)), 0) as total_volume_generated
  FROM "Token" t
  WHERE t."createdAt" >= ${startTime}
  GROUP BY t.creator
  ORDER BY tokens_created DESC, total_volume_generated DESC
  LIMIT ${limit}
`
```

**AFTER:**
```typescript
const results: any[] = await context.prisma.$queryRaw`
  SELECT
    t.creator as address,
    COUNT(*) as tokens_created,
    COALESCE(SUM(CAST(NULLIF(t."volume24h", '') AS DECIMAL)), 0) as total_volume_generated
  FROM "Token" t
  WHERE t."createdAt" >= ${startTime}
    AND t."deletedAt" IS NULL
  GROUP BY t.creator
  HAVING COUNT(*) > 0
  ORDER BY tokens_created DESC, total_volume_generated DESC
  LIMIT ${limit}
`
```

### Fix 1.3: Leaderboard LIQUIDITY_PROVIDERS Query (Line 613-636)

**BEFORE:**
```typescript
WHERE le.timestamp >= ${startTime}
  GROUP BY le.provider
  HAVING COALESCE(SUM(...), 0) > 0
```

**AFTER:**
```typescript
WHERE le.timestamp >= ${startTime}
  AND le."poolId" IN (
    SELECT id FROM "Pool" WHERE "deletedAt" IS NULL
  )
  GROUP BY le.provider
  HAVING COALESCE(SUM(...), 0) > 0
```

---

## 2. Add Select Clause to Leaderboard User Fetches

**File:** `/Users/munay/dev/Astro/astro-launchpad/backend/api-gateway-v2/src/graphql/resolvers/index.ts`

### Fix 2.1: TRADERS User Fetch (Line 522-525)

**BEFORE:**
```typescript
const users = addresses.length > 0 ? await context.prisma.user.findMany({
  where: { address: { in: addresses } },
  
}) : []
```

**AFTER:**
```typescript
const users = addresses.length > 0 ? await context.prisma.user.findMany({
  where: { address: { in: addresses } },
  select: {
    id: true,
    address: true,
    points: true,
    level: true,
    referrals: true,
    tokensCreatedCount: true,
    totalVolumeTraded: true,
    totalLiquidityProvided: true,
    createdAt: true,
    updatedAt: true,
  }
}) : []
```

### Fix 2.2: CREATORS User Fetch (Line 575-578)

**BEFORE:**
```typescript
const users = addresses.length > 0 ? await context.prisma.user.findMany({
  where: { address: { in: addresses } },
  
}) : []
```

**AFTER:**
```typescript
const users = addresses.length > 0 ? await context.prisma.user.findMany({
  where: { address: { in: addresses } },
  select: {
    id: true,
    address: true,
    points: true,
    level: true,
    referrals: true,
    tokensCreatedCount: true,
    totalVolumeTraded: true,
    totalLiquidityProvided: true,
    createdAt: true,
    updatedAt: true,
  }
}) : []
```

### Fix 2.3: LIQUIDITY_PROVIDERS User Fetch (Line 646-648)

**BEFORE:**
```typescript
const [users, feesResults] = await Promise.all([
  addresses.length > 0 ? context.prisma.user.findMany({
    where: { address: { in: addresses } },
  }) : Promise.resolve([]),
```

**AFTER:**
```typescript
const [users, feesResults] = await Promise.all([
  addresses.length > 0 ? context.prisma.user.findMany({
    where: { address: { in: addresses } },
    select: {
      id: true,
      address: true,
      points: true,
      level: true,
      referrals: true,
      tokensCreatedCount: true,
      totalVolumeTraded: true,
      totalLiquidityProvided: true,
      createdAt: true,
      updatedAt: true,
    }
  }) : Promise.resolve([]),
```

---

## 3. Add Connection Pool Configuration to .env

**Files:**
- `/Users/munay/dev/Astro/astro-launchpad/backend/shared/.env.example`
- `/Users/munay/dev/Astro/astro-launchpad/backend/api-gateway-v2/.env.example`

**BEFORE:**
```env
# Database Configuration
DATABASE_URL="postgresql://user:password@localhost:5432/astroshibapop?schema=public"
```

**AFTER:**
```env
# =============================================================================
# DATABASE - PostgreSQL with Connection Pooling
# =============================================================================
# Production: Use connection pooler (port 6543 for Supabase pgBouncer)
# Migrations: Use direct connection (port 5432 - NO pooler)
DATABASE_URL="postgresql://postgres.[project-id]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?schema=public"

# Direct database connection for migrations (bypasses pooler)
DIRECT_DATABASE_URL="postgresql://postgres.[project-id]:[password]@aws-0-[region].database.supabase.com:5432/postgres?schema=public"

# Prisma Query Timeout
DATABASE_QUERY_TIMEOUT="20000"
```

**Add to api-gateway .env.example also:**
```env
# Connection pooling configuration (Supabase example)
# Replace with your actual credentials
DATABASE_URL="postgresql://postgres.YOUR_PROJECT:[PASSWORD]@aws-0-REGION.pooler.supabase.com:6543/postgres?schema=public"
DIRECT_DATABASE_URL="postgresql://postgres.YOUR_PROJECT:[PASSWORD]@aws-0-REGION.database.supabase.com:5432/postgres?schema=public"
```

---

## 4. Add Missing Indexes to Schema

**File:** `/Users/munay/dev/Astro/astro-launchpad/backend/shared/prisma/schema.prisma`

### Fix 4.1: User Model (After Line 137)

**BEFORE:**
```prisma
model User {
  id                     String   @id @default(cuid())
  address                String   @unique
  points                 Int      @default(0)
  level                  Int      @default(1)
  referrals              Int      @default(0)
  tokensCreatedCount     Int      @default(0)
  totalVolumeTraded      String   @default("0")
  totalLiquidityProvided String   @default("0")
  createdAt              DateTime @default(now())
  updatedAt              DateTime @updatedAt
  achievements           Achievement[]
  transactions           Transaction[]
  activitySnapshots      UserActivitySnapshot[]

  @@index([points])
  @@index([level])
}
```

**AFTER:**
```prisma
model User {
  id                     String   @id @default(cuid())
  address                String   @unique
  points                 Int      @default(0)
  level                  Int      @default(1)
  referrals              Int      @default(0)
  tokensCreatedCount     Int      @default(0)
  totalVolumeTraded      String   @default("0")
  totalLiquidityProvided String   @default("0")
  createdAt              DateTime @default(now())
  updatedAt              DateTime @updatedAt
  achievements           Achievement[]
  transactions           Transaction[]
  activitySnapshots      UserActivitySnapshot[]

  @@index([address])
  @@index([points])
  @@index([level])
  @@index([points(sort: Desc), level(sort: Desc)])
  @@index([createdAt(sort: Desc)])
}
```

### Fix 4.2: Transaction Model (After Line 201)

**BEFORE:**
```prisma
model Transaction {
  // ... fields ...
  @@index([from])
  @@index([to])
  @@index([timestamp])
  @@index([type])
  @@index([from, type, timestamp, status])
  @@index([type, status, timestamp])
  @@index([tokenAddress, timestamp(sort: Desc)])
  @@index([tokenAddress, type, timestamp(sort: Desc)])
}
```

**AFTER:**
```prisma
model Transaction {
  // ... fields ...
  @@index([from])
  @@index([to])
  @@index([timestamp])
  @@index([type])
  @@index([userId])
  @@index([userId, timestamp(sort: Desc)])
  @@index([from, type, timestamp, status])
  @@index([type, status, timestamp])
  @@index([tokenAddress, timestamp(sort: Desc)])
  @@index([tokenAddress, type, timestamp(sort: Desc)])
}
```

---

## 5. Add Graceful Shutdown Hooks

**File:** `/Users/munay/dev/Astro/astro-launchpad/backend/api-gateway-v2/src/index.ts` (or main server file)

**ADD:**
```typescript
import { disconnectPrisma } from './lib/prisma.js'

// Graceful shutdown handlers
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully')
  await disconnectPrisma()
  await server.stop()
  process.exit(0)
})

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully')
  await disconnectPrisma()
  await server.stop()
  process.exit(0)
})
```

---

## 6. Create Migration for Indexes

**File:** Create new migration: `/Users/munay/dev/Astro/astro-launchpad/backend/shared/prisma/migrations/[timestamp]_add_missing_indexes/migration.sql`

```sql
-- Add User indexes for leaderboard queries
CREATE INDEX "User_address_idx" ON "User"("address");
CREATE INDEX "User_points_level_desc_idx" ON "User"("points" DESC, "level" DESC);
CREATE INDEX "User_createdAt_desc_idx" ON "User"("createdAt" DESC);

-- Add Transaction indexes for user lookups
CREATE INDEX "Transaction_userId_idx" ON "Transaction"("userId");
CREATE INDEX "Transaction_userId_timestamp_desc_idx" ON "Transaction"("userId", "timestamp" DESC);
```

**Run:**
```bash
cd backend/shared
pnpm prisma migrate deploy
```

---

## Implementation Checklist

- [ ] Fix raw SQL soft-delete filters (3 queries)
- [ ] Add select clauses to leaderboard queries (3 locations)
- [ ] Update .env.example files with connection pool config
- [ ] Add missing indexes to User and Transaction models
- [ ] Create and run migration for new indexes
- [ ] Add graceful shutdown hooks to server
- [ ] Test with `NODE_ENV=production`
- [ ] Verify indexes are used: `EXPLAIN ANALYZE SELECT * FROM "Token" WHERE graduated = true`
- [ ] Monitor: `SELECT query, mean_time FROM pg_stat_statements WHERE mean_time > 100`

---

## Testing

```bash
# Run database health check
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ health { status database cache } }"}'

# Test leaderboard query with soft-delete
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ leaderboard(type: TRADERS, limit: 10) { rank address volume24h } }"}'

# Verify connection pooling
psql -c "SELECT count(*) FROM pg_stat_activity" -d "your_database"
```

---

## Deployment Steps

1. **Backup database**
   ```bash
   pg_dump your_database > backup-$(date +%Y%m%d).sql
   ```

2. **Apply fixes in order:**
   - Schema changes (indexes)
   - Migration deployment
   - Query fixes in resolvers
   - Config updates
   - Shutdown hooks

3. **Test in staging**
   ```bash
   NODE_ENV=production npm run build
   NODE_ENV=production npm start
   ```

4. **Monitor in production**
   ```sql
   SELECT query, calls, mean_time 
   FROM pg_stat_statements 
   ORDER BY mean_time DESC LIMIT 20;
   ```

---

**Estimated Total Time:** 6 hours (all fixes)  
**Critical Path:** 3 hours (soft-delete + pooling + indexes)
