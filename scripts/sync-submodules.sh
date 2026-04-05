#!/bin/bash
# =============================================================================
# Astro Protocol - Submodule Synchronization Script
# =============================================================================
#
# This script syncs all submodules to their latest main branch.
# Use this after cloning or when you want to update all submodules.
#
# Usage: ./scripts/sync-submodules.sh
#

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
RESET='\033[0m'

echo -e "${CYAN}Astro Protocol - Submodule Sync${RESET}"
echo ""

# Initialize submodules if not already done
echo -e "${YELLOW}Initializing submodules...${RESET}"
git submodule update --init --recursive

# Sync each submodule to main
SUBMODULES=("astro-core" "astro-launchpad" "astro-swap")

for submodule in "${SUBMODULES[@]}"; do
  if [ -d "$submodule" ]; then
    echo -e "${CYAN}Syncing $submodule...${RESET}"
    cd "$submodule"

    # Fetch latest
    git fetch origin

    # Check if main branch exists, otherwise use master
    if git show-ref --verify --quiet refs/heads/main; then
      git checkout main
      git pull origin main
    elif git show-ref --verify --quiet refs/heads/master; then
      git checkout master
      git pull origin master
    else
      echo -e "${RED}Warning: No main/master branch found in $submodule${RESET}"
    fi

    cd ..
    echo -e "${GREEN}✓ $submodule synced${RESET}"
  else
    echo -e "${RED}Warning: $submodule directory not found${RESET}"
  fi
done

echo ""
echo -e "${GREEN}✓ All submodules synced successfully${RESET}"
echo ""
echo -e "${YELLOW}Tip: Run 'pnpm install' to update dependencies${RESET}"
