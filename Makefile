# Astro Protocol - Root Makefile
# Simplified wrapper for Nx commands
#
# This Makefile provides convenient shortcuts for common operations.
# All build orchestration is handled by Nx for caching and parallelization.

.PHONY: help install build test lint fmt dev clean graph verify ci

# Colors
CYAN := \033[0;36m
GREEN := \033[0;32m
YELLOW := \033[1;33m
RESET := \033[0m

#=============================================================================
# HELP
#=============================================================================

help: ## Show this help
	@echo "$(CYAN)Astro Protocol - Monorepo Commands$(RESET)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(CYAN)%-18s$(RESET) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(YELLOW)Nx Commands:$(RESET)"
	@echo "  nx graph              - Visualize dependencies"
	@echo "  nx affected:build     - Build only changed projects"
	@echo "  nx affected:test      - Test only changed projects"

#=============================================================================
# CORE COMMANDS
#=============================================================================

install: ## Install all dependencies
	@echo "$(GREEN)Installing dependencies...$(RESET)"
	pnpm install

build: ## Build all projects
	@echo "$(GREEN)Building all projects...$(RESET)"
	nx run-many --target=build --all

test: ## Run all tests
	@echo "$(GREEN)Running all tests...$(RESET)"
	nx run-many --target=test --all

lint: ## Lint all projects
	@echo "$(GREEN)Linting all projects...$(RESET)"
	nx run-many --target=lint --all

typecheck: ## TypeScript type checking
	nx run-many --target=typecheck --all --parallel

#=============================================================================
# FORMATTING
#=============================================================================

fmt: ## Format all code (Rust + TypeScript)
	@echo "$(GREEN)Formatting code...$(RESET)"
	cd astro-core && cargo fmt --all
	cd astro-swap && cargo fmt --all
	cd astro-launchpad/contracts && cargo fmt --all || true
	pnpm exec prettier --write "**/*.{json,md,yml,yaml}" || true

#=============================================================================
# DEVELOPMENT
#=============================================================================

dev: ## Start all dev servers
	nx run-many --target=dev --all --parallel

dev-launchpad: ## Start launchpad dev server
	nx run astro-launchpad:dev

dev-swap: ## Start swap dev server
	nx run astro-swap:dev

#=============================================================================
# PROJECT-SPECIFIC
#=============================================================================

build-core: ## Build astro-core
	nx run astro-core:build

build-launchpad: ## Build astro-launchpad
	nx run astro-launchpad:build

build-swap: ## Build astro-swap
	nx run astro-swap:build

#=============================================================================
# AFFECTED (CI-optimized)
#=============================================================================

build-affected: ## Build only affected projects
	nx affected --target=build --base=main

test-affected: ## Test only affected projects
	nx affected --target=test --base=main

lint-affected: ## Lint only affected projects
	nx affected --target=lint --base=main

#=============================================================================
# DATABASE
#=============================================================================

db-migrate: ## Run Prisma migrations
	nx run astro-launchpad:db:migrate

db-studio: ## Open Prisma Studio
	nx run astro-launchpad:db:studio

#=============================================================================
# VERIFICATION & CI
#=============================================================================

verify: ## Full verification (build + test + lint)
	@echo "$(GREEN)Running full verification...$(RESET)"
	nx run-many --target=build,test,lint --all

ci: ## CI pipeline
	pnpm install --frozen-lockfile
	nx affected --target=build,test,lint --base=origin/main --parallel=3

#=============================================================================
# CLEANUP
#=============================================================================

clean: ## Clean all build artifacts
	@echo "$(YELLOW)Cleaning...$(RESET)"
	nx run-many --target=clean --all
	rm -rf .nx/cache

clean-deep: clean ## Deep clean (removes node_modules, target)
	find . -name "node_modules" -type d -prune -exec rm -rf {} + 2>/dev/null || true
	find . -name "target" -type d -prune -exec rm -rf {} + 2>/dev/null || true
	find . -name ".next" -type d -prune -exec rm -rf {} + 2>/dev/null || true
	find . -name "dist" -type d -prune -exec rm -rf {} + 2>/dev/null || true

#=============================================================================
# VISUALIZATION
#=============================================================================

graph: ## Show dependency graph
	nx graph

#=============================================================================
# DEFAULT
#=============================================================================

.DEFAULT_GOAL := help
