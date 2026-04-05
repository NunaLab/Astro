#!/bin/bash
# =============================================================================
# Astro Protocol - Core Version Sync Script
# =============================================================================
set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
RESET='\033[0m'

if [ -n "$1" ]; then
  VERSION="$1"
else
  if [ -f "astro-core/Cargo.toml" ]; then
    VERSION=$(grep -m1 'version = ' astro-core/Cargo.toml | sed 's/version = "\(.*\)"/\1/' | tr -d ' ')
    VERSION="v$VERSION"
  else
    echo -e "${RED}Error: Could not determine version.${RESET}"
    exit 1
  fi
fi

echo -e "${CYAN}Syncing to version: ${GREEN}$VERSION${RESET}"

for file in "astro-swap/Cargo.toml" "astro-launchpad/contracts/Cargo.toml"; do
  if [ -f "$file" ] && grep -q 'astro-core-shared.*tag' "$file"; then
    sed -i '' "s/tag = \"v[^\"]*\"/tag = \"$VERSION\"/" "$file" 2>/dev/null || \
    sed -i "s/tag = \"v[^\"]*\"/tag = \"$VERSION\"/" "$file"
    echo -e "${GREEN}✓ Updated $file${RESET}"
  fi
done

echo -e "${GREEN}✓ Version sync complete${RESET}"
