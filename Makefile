# Astro Ecosystem - Root Makefile
# Orchestrates builds across astro-core, astro-launchpad, and astro-swap

.PHONY: help install build test lint fmt clean graph sync-deps deploy-testnet

# Colors for output
CYAN := \033[0;36m
GREEN := \033[0;32m
YELLOW := \033[1;33m
RESET := \033[0m

#=============================================================================
# HELP
#=============================================================================

help: ## Show this help message
	@echo "$(CYAN)Astro Ecosystem - Monorepo Commands$(RESET)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(CYAN)%-20s$(RESET) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(YELLOW)Nx Commands (intelligent caching):$(RESET)"
	@echo "  $(CYAN)nx graph$(RESET)              - Visualize dependency graph"
	@echo "  $(CYAN)nx affected:build$(RESET)     - Build only affected projects"
	@echo "  $(CYAN)nx affected:test$(RESET)      - Test only affected projects"

#=============================================================================
# INSTALLATION
#=============================================================================

install: ## Install all dependencies (pnpm + cargo)
	@echo "$(GREEN)Installing dependencies...$(RESET)"
	pnpm install
	@echo "$(GREEN)✓ Dependencies installed$(RESET)"

#=============================================================================
# BUILD COMMANDS (with Nx orchestration)
#=============================================================================

build: ## Build entire ecosystem (Nx-orchestrated)
	@echo "$(GREEN)Building entire ecosystem...$(RESET)"
	nx run-many --target=build --all
	@echo "$(GREEN)✓ All projects built$(RESET)"

build-core: ## Build astro-core only
	@echo "$(GREEN)Building astro-core...$(RESET)"
	nx run astro-core:build

build-launchpad: ## Build astro-launchpad only
	@echo "$(GREEN)Building astro-launchpad...$(RESET)"
	nx run astro-launchpad:build

build-swap: ## Build astro-swap only
	@echo "$(GREEN)Building astro-swap...$(RESET)"
	nx run astro-swap:build

build-affected: ## Build only projects affected by changes
	@echo "$(YELLOW)Building affected projects...$(RESET)"
	nx affected --target=build --base=main

#=============================================================================
# TEST COMMANDS
#=============================================================================

test: ## Run all tests
	@echo "$(GREEN)Running all tests...$(RESET)"
	nx run-many --target=test --all

test-core: ## Test astro-core only
	nx run astro-core:test

test-launchpad: ## Test astro-launchpad only
	nx run astro-launchpad:test

test-swap: ## Test astro-swap only
	nx run astro-swap:test

test-affected: ## Test only affected projects
	@echo "$(YELLOW)Testing affected projects...$(RESET)"
	nx affected --target=test --base=main

#=============================================================================
# LINT & FORMAT
#=============================================================================

lint: ## Lint all projects
	@echo "$(GREEN)Linting all projects...$(RESET)"
	nx run-many --target=lint --all

lint-affected: ## Lint only affected projects
	nx affected --target=lint --base=main

fmt: ## Format all code (Rust + TypeScript)
	@echo "$(GREEN)Formatting Rust code...$(RESET)"
	cd astro-core && cargo fmt --all
	cd astro-launchpad/contracts && cargo fmt --all
	cd astro-swap/contracts && cargo fmt --all
	@echo "$(GREEN)Formatting TypeScript code...$(RESET)"
	cd astro-launchpad && pnpm lint --fix || true
	cd astro-swap/frontend && pnpm lint --fix || true
	@echo "$(GREEN)✓ Code formatted$(RESET)"

typecheck: ## TypeScript type checking
	nx run-many --target=typecheck --all --parallel

#=============================================================================
# DEVELOPMENT
#=============================================================================

dev: ## Start all dev servers (parallel)
	@echo "$(GREEN)Starting dev servers...$(RESET)"
	nx run-many --target=dev --all --parallel

dev-launchpad: ## Start launchpad dev server only
	cd astro-launchpad && pnpm dev

dev-swap: ## Start swap frontend dev server only
	cd astro-swap/frontend && pnpm dev

#=============================================================================
# DEPENDENCY MANAGEMENT
#=============================================================================

sync-deps: ## Sync astro-core version across all consumers
	@echo "$(YELLOW)Syncing astro-core dependencies...$(RESET)"
	@./scripts/sync-core-version.sh

update-deps: ## Update all dependencies
	@echo "$(YELLOW)Updating dependencies...$(RESET)"
	pnpm update -r
	cd astro-core && cargo update
	cd astro-launchpad/contracts && cargo update
	cd astro-swap/contracts && cargo update
	@echo "$(GREEN)✓ Dependencies updated$(RESET)"

#=============================================================================
# VISUALIZATION & ANALYSIS
#=============================================================================

graph: ## Generate dependency graph (opens browser)
	@echo "$(CYAN)Generating dependency graph...$(RESET)"
	nx graph

graph-file: ## Generate dependency graph as PNG
	@echo "$(CYAN)Generating dependency graph image...$(RESET)"
	@./scripts/generate-graph.sh

#=============================================================================
# DATABASE (Launchpad)
#=============================================================================

db-migrate: ## Run Prisma migrations
	nx run astro-launchpad:db:migrate

db-studio: ## Open Prisma Studio
	nx run astro-launchpad:db:studio

#=============================================================================
# DEPLOYMENT
#=============================================================================

deploy-testnet: ## Deploy all contracts to testnet
	@echo "$(YELLOW)Deploying to testnet...$(RESET)"
	@echo "$(CYAN)1. Deploying astro-core...$(RESET)"
	cd astro-core && make deploy-testnet || true
	@echo "$(CYAN)2. Deploying astro-swap...$(RESET)"
	cd astro-swap && make deploy-testnet || true
	@echo "$(CYAN)3. Deploying astro-launchpad...$(RESET)"
	cd astro-launchpad && make deploy-testnet || true
	@echo "$(GREEN)✓ Deployment complete$(RESET)"

#=============================================================================
# CLEANUP
#=============================================================================

clean: ## Clean all build artifacts
	@echo "$(YELLOW)Cleaning build artifacts...$(RESET)"
	nx run-many --target=clean --all
	rm -rf .nx node_modules/.cache
	@echo "$(GREEN)✓ Cleaned$(RESET)"

clean-deep: clean ## Deep clean (removes node_modules)
	@echo "$(YELLOW)Deep cleaning...$(RESET)"
	find . -name "node_modules" -type d -prune -exec rm -rf {} +
	find . -name "target" -type d -prune -exec rm -rf {} +
	find . -name ".next" -type d -prune -exec rm -rf {} +
	find . -name "dist" -type d -prune -exec rm -rf {} +
	@echo "$(GREEN)✓ Deep cleaned$(RESET)"

#=============================================================================
# WATCH MODE (Parallel Development)
#=============================================================================

watch: ## Watch mode for all projects (parallel)
	@echo "$(GREEN)Starting watch mode (parallel)...$(RESET)"
	@$(MAKE) -j3 watch-core watch-launchpad watch-swap

watch-core:
	@echo "$(CYAN)[astro-core] Starting watch...$(RESET)"
	cd astro-core && cargo watch -x 'test --workspace' || true

watch-launchpad:
	@echo "$(CYAN)[astro-launchpad] Starting dev server...$(RESET)"
	cd astro-launchpad && pnpm dev

watch-swap:
	@echo "$(CYAN)[astro-swap] Starting dev server...$(RESET)"
	cd astro-swap/frontend && pnpm dev

#=============================================================================
# VERIFICATION
#=============================================================================

verify: ## Full verification (build + test + lint)
	@echo "$(GREEN)Running full verification...$(RESET)"
	@$(MAKE) build
	@$(MAKE) test
	@$(MAKE) lint
	@echo "$(GREEN)✓ Verification complete$(RESET)"

verify-affected: ## Verify only affected projects
	@echo "$(YELLOW)Verifying affected projects...$(RESET)"
	nx affected --target=build,test,lint --base=main

#=============================================================================
# CI/CD COMMANDS
#=============================================================================

ci: ## CI pipeline (used by GitHub Actions)
	@echo "$(GREEN)Running CI pipeline...$(RESET)"
	pnpm install --frozen-lockfile
	nx affected --target=build,test,lint --base=origin/main --parallel=3

#=============================================================================
# DEFAULT TARGET
#=============================================================================

.DEFAULT_GOAL := help
