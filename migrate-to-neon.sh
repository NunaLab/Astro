#!/bin/bash
set -e

echo "🔄 Migrating API Gateway to Neon Database"
echo "=========================================="

# Check if DATABASE_URL is provided
if [ -z "$1" ]; then
  echo "❌ Error: DATABASE_URL not provided"
  echo ""
  echo "Usage: ./migrate-to-neon.sh 'postgresql://user:pass@host/db?sslmode=require'"
  echo ""
  echo "Get your Neon connection string from:"
  echo "https://console.neon.tech/ → Your Project → Connection Details → Pooled connection"
  exit 1
fi

DATABASE_URL="$1"
API_GATEWAY_DIR="astro-launchpad/backend/api-gateway-v2"

echo ""
echo "✅ DATABASE_URL received"

# Step 1: Update DATABASE_URL in Vercel
echo ""
echo "📝 Step 1: Updating DATABASE_URL in Vercel..."
if [ -z "$VERCEL_TOKEN" ]; then
  echo "⚠️  VERCEL_TOKEN not set. Skipping Vercel update."
  echo "   You'll need to update manually at:"
  echo "   https://vercel.com/nunalabs-projects/api-gateway-v2/settings/environment-variables"
else
  PROJECT_ID="prj_EJfm9FKM9wNWOYH8hp3TMfaJMn2o"
  TEAM_ID="team_WWWCdgHNWlHrbpK6IBj761Dr"

  # Find existing DATABASE_URL env var ID
  ENV_ID=$(curl -s "https://api.vercel.com/v9/projects/${PROJECT_ID}/env?teamId=${TEAM_ID}" \
    -H "Authorization: Bearer $VERCEL_TOKEN" | jq -r '.envs[] | select(.key=="DATABASE_URL") | .id')

  if [ -n "$ENV_ID" ]; then
    echo "   Found existing DATABASE_URL (ID: $ENV_ID)"
    echo "   Deleting old value..."
    curl -X DELETE "https://api.vercel.com/v9/projects/${PROJECT_ID}/env/${ENV_ID}?teamId=${TEAM_ID}" \
      -H "Authorization: Bearer $VERCEL_TOKEN" > /dev/null
  fi

  echo "   Creating new DATABASE_URL..."
  curl -X POST "https://api.vercel.com/v10/projects/${PROJECT_ID}/env?teamId=${TEAM_ID}" \
    -H "Authorization: Bearer $VERCEL_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"key\": \"DATABASE_URL\",
      \"value\": \"${DATABASE_URL}\",
      \"type\": \"encrypted\",
      \"target\": [\"production\", \"preview\"]
    }" > /dev/null

  echo "   ✅ DATABASE_URL updated in Vercel"
fi

# Step 2: Run Prisma migrations
echo ""
echo "📝 Step 2: Running Prisma migrations on Neon..."
cd "$API_GATEWAY_DIR"

# Set DATABASE_URL for migration
export DATABASE_URL="$DATABASE_URL"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "   Installing dependencies..."
  pnpm install
fi

# Generate Prisma Client
echo "   Generating Prisma Client..."
pnpm prisma generate

# Run migrations
echo "   Running migrations..."
pnpm prisma migrate deploy

echo "   ✅ Migrations completed"

# Step 3: Verify connection
echo ""
echo "📝 Step 3: Verifying database connection..."
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.\$queryRaw\`SELECT 1\`.then(() => {
  console.log('   ✅ Database connection successful');
  process.exit(0);
}).catch((err) => {
  console.error('   ❌ Database connection failed:', err.message);
  process.exit(1);
}).finally(() => prisma.\$disconnect());
"

# Step 4: Redeploy API Gateway
echo ""
echo "📝 Step 4: Redeploying API Gateway to Vercel..."
cd ../../..

if [ -z "$VERCEL_TOKEN" ]; then
  echo "⚠️  VERCEL_TOKEN not set. Manual redeploy required:"
  echo "   https://vercel.com/nunalabs-projects/api-gateway-v2"
else
  echo "   Triggering deployment..."
  curl -X POST "https://api.vercel.com/v13/deployments?teamId=${TEAM_ID}" \
    -H "Authorization: Bearer $VERCEL_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "api-gateway-v2",
      "project": "api-gateway-v2",
      "target": "production",
      "gitSource": {
        "type": "github",
        "repoId": "munay/Astro",
        "ref": "main"
      }
    }' > /dev/null

  echo "   ✅ Deployment triggered"
  echo "   Monitor at: https://vercel.com/nunalabs-projects/api-gateway-v2/deployments"
fi

echo ""
echo "=========================================="
echo "✅ Migration Complete!"
echo ""
echo "Next steps:"
echo "1. Wait 2-3 minutes for Vercel deployment"
echo "2. Test health endpoint:"
echo "   curl https://api-gateway-v2-nunalabs-projects.vercel.app/health"
echo "3. Expected: {\"status\":\"healthy\",\"database\":{\"connected\":true}}"
echo ""
