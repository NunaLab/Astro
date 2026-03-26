# Astro Ecosystem Architecture Consolidation Plan

> **Goal**: Single source of truth for shared code, maintainable across 3 repositories

## Executive Summary

| Metric | Before | After |
|--------|--------|-------|
| Math implementations | 6 files (~2,500 lines) | 1 file (~650 lines) |
| Error type definitions | 3 definitions | 1 definition |
| Test coverage duplication | ~40% redundant | 0% redundant |
| Update effort for math bug | 6 files, 3 repos | 1 file, 1 repo |

---

## Phase 1: Enhance astro-core (Foundation)

### 1.1 Add Missing Functions to `astro-core/contracts/shared/src/math/mod.rs`

```rust
// New constants
/// Minimum trade amount: 0.1 XLM = 1,000,000 stroops
/// Prevents dust attacks and ensures fees don't round to 0
pub const MIN_TRADE_AMOUNT: i128 = 1_000_000;

// New function
/// Apply basis points with ROUND UP (for fee calculations)
/// Ensures protocol always receives at least 1 stroop on any trade
/// Formula: ceil((amount * bps) / 10000) = (amount * bps + 9999) / 10000
#[inline]
pub fn apply_bps_round_up(amount: i128, bps: u32) -> Result<i128, SharedError> {
    if bps == 0 {
        return Ok(0);
    }
    let numerator = safe_mul(amount, bps as i128)?;
    let numerator_adjusted = safe_add(numerator, BPS_DENOMINATOR - 1)?;
    safe_div(numerator_adjusted, BPS_DENOMINATOR)
}
```

### 1.2 Add Tests for New Functions

```rust
#[test]
fn test_min_trade_amount() {
    assert_eq!(MIN_TRADE_AMOUNT, 1_000_000); // 0.1 XLM
}

#[test]
fn test_apply_bps_round_up() {
    // 0.05% of 1,000,000 = 50 (exact)
    assert_eq!(apply_bps_round_up(1_000_000, 5).unwrap(), 50);
    // 0.05% of 1000 = 0.5 → rounds UP to 1
    assert_eq!(apply_bps_round_up(1000, 5).unwrap(), 1);
    // 0% of anything = 0
    assert_eq!(apply_bps_round_up(1000, 0).unwrap(), 0);
    // Compare with round down
    let fee_down = apply_bps(1000, 5).unwrap(); // = 0
    let fee_up = apply_bps_round_up(1000, 5).unwrap(); // = 1
    assert!(fee_up >= fee_down);
}
```

### 1.3 Tag New Version

```bash
cd astro-core
git add .
git commit -m "feat(math): add MIN_TRADE_AMOUNT and apply_bps_round_up for fee calculations"
git tag v1.2.0
git push origin main --tags
```

---

## Phase 2: Update astro-launchpad

### 2.1 Update `sac-factory/Cargo.toml`

```toml
[dependencies]
soroban-sdk = "23.2.1"
astro-core-shared = { git = "https://github.com/nunalabs/astro-core", tag = "v1.2.0" }
```

### 2.2 Update `sac-factory/src/lib.rs`

Replace local imports:
```rust
// BEFORE
use crate::math::{safe_add, apply_bps_round_up, MIN_TRADE_AMOUNT};

// AFTER
use astro_core_shared::math::{
    safe_add, safe_sub, safe_mul, safe_div,
    apply_bps, apply_bps_round_up,
    MIN_TRADE_AMOUNT, BPS_DENOMINATOR,
};
```

### 2.3 Update `sac-factory/src/fee_management.rs`

```rust
// BEFORE
use crate::math;

// AFTER
use astro_core_shared::math;
```

### 2.4 Update Error Mapping

Create a thin wrapper to map `SharedError` → local `Error`:

```rust
// In sac-factory/src/errors.rs
impl From<astro_core_shared::SharedError> for Error {
    fn from(e: astro_core_shared::SharedError) -> Self {
        match e {
            SharedError::Overflow => Error::Overflow,
            SharedError::Underflow => Error::Underflow,
            SharedError::DivisionByZero => Error::DivisionByZero,
            SharedError::InvalidAmount => Error::InvalidAmount,
            _ => Error::InvalidState,
        }
    }
}
```

### 2.5 Delete Duplicate Files

```bash
# Remove local math implementations
rm contracts/sac-factory/src/math.rs
rm contracts/amm-pair/src/math.rs
# Update mod.rs files accordingly
```

### 2.6 Update amm-pair Similarly

Same process for `amm-pair/Cargo.toml` and imports.

---

## Phase 3: Update astro-swap

### 3.1 Add Dependency to Workspace `Cargo.toml`

```toml
[workspace.dependencies]
astro-core-shared = { git = "https://github.com/nunalabs/astro-core", tag = "v1.2.0" }
```

### 3.2 Update Each Contract

For `factory`, `pair`, `router`, `staking`, `aggregator`, `bridge`:

```toml
# contracts/pair/Cargo.toml
[dependencies]
astro-core-shared.workspace = true
```

```rust
// contracts/pair/src/lib.rs
use astro_core_shared::math::{
    get_amount_out, get_amount_in, sqrt, min,
    safe_add, safe_sub, safe_mul, safe_div,
};
```

### 3.3 Delete Orphaned Code

```bash
# Remove orphaned packages/math (never used)
rm -rf packages/math
# Remove duplicate contracts/shared/src/math.rs
rm contracts/shared/src/math.rs
```

---

## Phase 4: Validation

### 4.1 Test All Repos

```bash
# astro-core
cd ../astro-core && cargo test --workspace

# astro-launchpad
cd ../astro-launchpad/contracts && cargo test --workspace
cd ../astro-launchpad && pnpm test

# astro-swap
cd ../astro-swap && make test
```

### 4.2 Build Verification

```bash
# All contracts should build without local math
cd astro-launchpad/contracts/sac-factory && cargo build --release --target wasm32-unknown-unknown
cd astro-swap && make build
```

---

## Dependency Graph (After Consolidation)

```
astro-core v1.2.0 (canonical source)
    └── contracts/shared/
        ├── src/math/mod.rs      # All math functions
        ├── src/types.rs         # SharedError, common types
        ├── src/interfaces.rs    # Cross-contract interfaces
        └── src/events.rs        # Standard events

astro-launchpad
    ├── contracts/sac-factory    → uses astro-core-shared v1.2.0
    ├── contracts/amm-pair       → uses astro-core-shared v1.2.0
    ├── contracts/treasury-vault → uses astro-core-shared v1.2.0 (already)
    └── contracts/*              → uses astro-core-shared v1.2.0 (already)

astro-swap
    ├── contracts/factory        → uses astro-core-shared v1.2.0
    ├── contracts/pair           → uses astro-core-shared v1.2.0
    ├── contracts/router         → uses astro-core-shared v1.2.0
    └── contracts/*              → uses astro-core-shared v1.2.0
```

---

## Standards and Conventions

### Versioning Strategy

| Repo | Version Format | When to Bump |
|------|---------------|--------------|
| astro-core | `vX.Y.Z` (semver tags) | On any shared code change |
| astro-launchpad | Git commits | References astro-core tag |
| astro-swap | Git commits | References astro-core tag |

### Update Protocol

1. **Bug fix in math**: Update astro-core → tag → update consumers
2. **New feature**: Add to astro-core → tag → adopt in consumers
3. **Breaking change**: Major version bump, coordinate updates

### Code Organization Rules

| Location | Contains |
|----------|----------|
| `astro-core/shared/math` | All arithmetic, AMM calculations |
| `astro-core/shared/types` | SharedError, TokenMetadata, FeeConfig |
| `astro-core/shared/interfaces` | Cross-contract traits |
| Consumer contracts | Business logic only, no duplicate math |

### Error Handling Pattern

```rust
// In consumer contracts, map errors at boundaries:
pub fn buy_tokens(...) -> Result<i128, Error> {
    let fee = astro_core_shared::math::apply_bps_round_up(amount, bps)
        .map_err(|e| Error::from(e))?;
    // ... business logic
}
```

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Git dependency unavailable | Pin to specific tag, mirror if needed |
| Breaking change in core | Semantic versioning, test before bump |
| Compilation time increase | Minimal: shared lib is small |
| Circular dependencies | Core has no deps on consumers |

---

## Estimated Effort

| Phase | Tasks | Complexity |
|-------|-------|------------|
| Phase 1 | Add 2 functions + tests to astro-core | Low |
| Phase 2 | Update sac-factory + amm-pair | Medium |
| Phase 3 | Update all astro-swap contracts | Medium |
| Phase 4 | Validation and cleanup | Low |

---

## Checklist

- [ ] Phase 1.1: Add `MIN_TRADE_AMOUNT` to astro-core
- [ ] Phase 1.2: Add `apply_bps_round_up` to astro-core
- [ ] Phase 1.3: Add tests
- [ ] Phase 1.4: Tag v1.2.0
- [ ] Phase 2.1: Update sac-factory Cargo.toml
- [ ] Phase 2.2: Update sac-factory imports
- [ ] Phase 2.3: Add SharedError mapping
- [ ] Phase 2.4: Delete sac-factory/src/math.rs
- [ ] Phase 2.5: Update amm-pair similarly
- [ ] Phase 2.6: Delete contracts-shared duplicate math
- [ ] Phase 3.1: Add astro-core to astro-swap workspace
- [ ] Phase 3.2: Update all astro-swap contracts
- [ ] Phase 3.3: Delete orphaned packages/math
- [ ] Phase 3.4: Delete shared/src/math.rs
- [ ] Phase 4.1: Run all tests
- [ ] Phase 4.2: Verify builds
- [ ] Phase 4.3: Deploy to testnet
