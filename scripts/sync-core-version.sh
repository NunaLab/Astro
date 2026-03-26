#!/bin/bash
# Sync astro-core version across all consumer repositories

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
RESET='\033[0m'

echo -e "${CYAN}Syncing astro-core versions...${RESET}"

# Get latest tag from astro-core
cd astro-core
LATEST_TAG=$(git describe --tags --abbrev=0 2>/dev/null || echo "v1.5.0")
echo -e "${GREEN}Latest astro-core version: ${LATEST_TAG}${RESET}"
cd ..

# Function to update Cargo.toml files
update_cargo_toml() {
    local file=$1
    if [ -f "$file" ]; then
        echo -e "${YELLOW}Updating $file...${RESET}"
        # macOS compatible sed
        sed -i.bak \
            "s|astro-core-shared = { git = \"https://github.com/nunalabs/astro-core\", tag = \".*\" }|astro-core-shared = { git = \"https://github.com/nunalabs/astro-core\", tag = \"$LATEST_TAG\" }|g" \
            "$file"
        rm -f "${file}.bak"
    fi
}

# Update astro-launchpad contracts
echo -e "${CYAN}Updating astro-launchpad contracts...${RESET}"
find astro-launchpad/contracts -name "Cargo.toml" -type f | while read -r file; do
    update_cargo_toml "$file"
done

# Update astro-swap contracts
echo -e "${CYAN}Updating astro-swap contracts...${RESET}"
find astro-swap/contracts -name "Cargo.toml" -type f | while read -r file; do
    update_cargo_toml "$file"
done

# Run cargo update in each workspace
echo -e "${CYAN}Running cargo update in astro-launchpad...${RESET}"
cd astro-launchpad/contracts
cargo update -p astro-core-shared
cd ../..

echo -e "${CYAN}Running cargo update in astro-swap...${RESET}"
cd astro-swap/contracts
cargo update -p astro-core-shared
cd ../..

# Update VERSIONS.md
echo -e "${CYAN}Updating VERSIONS.md...${RESET}"
cat > VERSIONS.md << EOF
# Astro Ecosystem - Version Management

Last updated: $(date +"%Y-%m-%d")

## Current Versions (Protocol 25)

| Package | Version | Updated |
|---------|---------|---------|
| \`soroban-sdk\` | 25.2.0 | 2026-03-06 |
| \`astro-core-shared\` | ${LATEST_TAG} | $(date +"%Y-%m-%d") |

## Workspace Dependencies

All consumer repos (astro-launchpad, astro-swap) must use:

\`\`\`toml
[workspace.dependencies]
soroban-sdk = "25.2.0"
astro-core-shared = { git = "https://github.com/nunalabs/astro-core", tag = "${LATEST_TAG}" }
\`\`\`

## Sync Command

To sync all repos to latest astro-core:

\`\`\`bash
make sync-deps
\`\`\`

## Versioning Strategy

- \`astro-core\` uses semantic versioning (v1.x.x)
- Tags are created when shared APIs change
- Consumer repos update via \`cargo update -p astro-core-shared\`
EOF

echo -e "${GREEN}✓ All repos synced to ${LATEST_TAG}${RESET}"
echo -e "${YELLOW}Remember to test builds:${RESET}"
echo -e "  make build"
