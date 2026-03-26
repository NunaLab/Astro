# Astro Ecosystem Coding Standards

> **Mantra**: Código Robusto, Escalable, Modular

## 1. Repository Structure

```
astro-core/           # Canonical shared library (v1.x.x tags)
├── contracts/shared/ # Types, math, interfaces, events
└── README.md

astro-launchpad/      # Token launchpad (git commits)
├── contracts/        # Consumes astro-core-shared
├── apps/web/         # Next.js frontend
└── backend/          # GraphQL API

astro-swap/           # DEX AMM (git commits)
├── contracts/        # Consumes astro-core-shared
├── sdk/              # TypeScript SDK
└── frontend/         # Vite frontend
```

## 2. Dependency Management

### Rule: Single Source of Truth

```toml
# CORRECT: Use astro-core for all shared code
[dependencies]
astro-core-shared = { git = "https://github.com/nunalabs/astro-core", tag = "v1.2.0" }

# WRONG: Local duplicate implementations
# crate::math  ← DELETE
```

### Version Pinning

| Scenario | Action |
|----------|--------|
| Production | Pin to specific tag: `tag = "v1.2.0"` |
| Development | Can use branch: `branch = "develop"` |
| Breaking change | Coordinate across repos |

## 3. Math Operations

### Always Use astro-core-shared::math

```rust
use astro_core_shared::math::{
    // Safe arithmetic
    safe_add, safe_sub, safe_mul, safe_div,
    // Basis points
    apply_bps, apply_bps_round_up, sub_bps, calculate_bps,
    // AMM calculations
    get_amount_out, get_amount_in, quote, sqrt,
    // Reserve operations
    update_reserves_add, update_reserves_sub, update_reserves_swap,
    // K invariant
    calculate_k, verify_k_invariant,
    // Phantom overflow protection
    mul_div_down, mul_div_up,
    // Constants
    MIN_TRADE_AMOUNT, BPS_DENOMINATOR, PRECISION, ONE_TOKEN,
};
```

### Rounding Philosophy (Uniswap V2 Best Practice)

| Operation | Rounding | Why |
|-----------|----------|-----|
| Fee calculation | Round UP | Protocol always receives ≥1 stroop |
| Token output | Round DOWN | Protect liquidity pool |
| XLM output | Round DOWN | Protect liquidity pool |
| Price quotes | Round DOWN | User sees conservative estimate |

```rust
// CORRECT: Round up for fees
let fee = apply_bps_round_up(amount, fee_bps)?;

// CORRECT: Round down for output (use mul_div_down)
let output = mul_div_down(amount_in, reserve_out, reserve_in)?;
```

## 4. Error Handling

### Use SharedError from astro-core

```rust
use astro_core_shared::SharedError;

// Map to local errors at contract boundary
impl From<SharedError> for Error {
    fn from(e: SharedError) -> Self {
        match e {
            SharedError::Overflow => Error::Overflow,
            SharedError::Underflow => Error::Underflow,
            SharedError::DivisionByZero => Error::DivisionByZero,
            SharedError::InvalidAmount => Error::InvalidAmount,
            SharedError::InsufficientBalance => Error::InsufficientBalance,
            _ => Error::InvalidState,
        }
    }
}
```

### Error Code Ranges

| Range | Category | Repository |
|-------|----------|------------|
| 1-9 | Initialization | All |
| 10-19 | Authorization | All |
| 20-29 | Validation | All |
| 30-39 | Token state | Launchpad |
| 40-49 | Trading | All |
| 50-59 | Math | astro-core |
| 60-69 | Access control | All |
| 70-79 | State management | All |
| 80-89 | Fee management | All |
| 90-99 | Deployment | Launchpad |
| 100-109 | Transaction | All |
| 110-119 | AMM/Graduation | Launchpad |
| 120-129 | Oracle | Launchpad |
| 130-139 | Reserved | - |
| 140-149 | Anti-whale/Trade | Launchpad |
| 150-159 | Emergency | All |
| 160-169 | DEX Bridge | Launchpad |

## 5. Fee Structure

### Constants (defined in astro-core)

```rust
pub const PROTOCOL_FEE_BPS: u32 = 5;    // 0.05% → Treasury
pub const LP_FEE_BPS: u32 = 25;         // 0.25% → Liquidity pool
pub const TOTAL_FEE_BPS: u32 = 30;      // 0.30% total
```

### Fee Distribution

```
User Trade (100 XLM)
    ├── Protocol Fee (0.05 XLM) → Treasury Vault
    ├── LP Fee (0.25 XLM)       → Stays in reserves (k grows)
    └── Net Trade (99.70 XLM)   → Used for swap calculation
```

### LP Fee Accumulation (Uniswap V2 Style)

```rust
// BUY: LP fee ADDS to reserves
pub fn execute_buy_with_lp_fee(&mut self, xlm_for_swap: i128, tokens_out: i128, lp_fee: i128) {
    self.xlm_reserve += xlm_for_swap + lp_fee;  // LP fee increases liquidity
    self.tokens_remaining -= tokens_out;
    self.k = self.xlm_reserve * self.tokens_remaining;  // k grows
}

// SELL: LP fee STAYS in reserves
pub fn execute_sell_with_lp_fee(&mut self, xlm_out_gross: i128, tokens_in: i128, lp_fee: i128) {
    let xlm_to_remove = xlm_out_gross - lp_fee;  // Only remove net
    self.xlm_reserve -= xlm_to_remove;
    self.tokens_remaining += tokens_in;
    self.k = self.xlm_reserve * self.tokens_remaining;  // k may grow
}
```

## 6. Testing Standards

### Coverage Targets

| Area | Target |
|------|--------|
| Math functions | 100% |
| Core contract logic | 95% |
| Error paths | 90% |
| Edge cases | 85% |

### Test Naming Convention

```rust
#[test]
fn test_<function>_<scenario>() { }

// Examples
fn test_apply_bps_round_up_small_amount() { }
fn test_buy_tokens_below_minimum_fails() { }
fn test_lp_fee_accumulates_over_trades() { }
```

### Required Test Categories

1. **Happy path**: Normal operation
2. **Edge cases**: Zero, max, boundary values
3. **Error cases**: All error conditions
4. **Overflow protection**: Large number handling
5. **Rounding behavior**: Verify direction

## 7. Git Workflow

### Branch Naming

```
feature/add-min-trade-amount
fix/lp-fee-not-accumulating
refactor/use-astro-core-math
```

### Commit Message Format

```
type(scope): description

feat(math): add apply_bps_round_up for fee calculations
fix(bonding): LP fee now accumulates in reserves
refactor(sac-factory): use astro-core-shared math
```

### Release Process

```bash
# astro-core (tagged releases)
git tag v1.2.0
git push origin main --tags

# Consumers update dependency
[dependencies]
astro-core-shared = { tag = "v1.2.0" }
```

## 8. Security Checklist

### Before Every Contract Change

- [ ] Overflow/underflow protection (use safe_* functions)
- [ ] Division by zero checks
- [ ] Minimum amount validation (MIN_TRADE_AMOUNT)
- [ ] Fee rounding direction (UP for protocol, DOWN for user)
- [ ] K invariant maintained after swaps
- [ ] Authorization checks on admin functions
- [ ] Slippage protection
- [ ] Reentrancy consideration

### OWASP-Adjacent for Smart Contracts

| Risk | Mitigation |
|------|------------|
| Integer overflow | `checked_*` operations |
| Dust attacks | MIN_TRADE_AMOUNT |
| Fee manipulation | Round UP for protocol fees |
| Price manipulation | K invariant verification |
| Front-running | Slippage tolerance |

## 9. Performance Guidelines

### WASM Optimization

```toml
[profile.release]
opt-level = "z"          # Optimize for size
lto = true               # Link-time optimization
codegen-units = 1        # Better optimization
panic = "abort"          # Smaller binary
strip = "symbols"        # Remove debug symbols
overflow-checks = true   # Keep safety checks!
```

### Function Inlining

```rust
#[inline]  // Use for small, frequently called functions
pub fn safe_add(a: i128, b: i128) -> Result<i128, SharedError> {
    a.checked_add(b).ok_or(SharedError::Overflow)
}
```

## 10. Documentation Standards

### Function Documentation

```rust
/// Calculate output amount for AMM swap (constant product)
///
/// Uses mul_div_down for phantom overflow protection.
/// Rounds DOWN to protect liquidity pool.
///
/// # Arguments
/// * `amount_in` - Input amount (must be > 0)
/// * `reserve_in` - Input token reserve
/// * `reserve_out` - Output token reserve
/// * `fee_bps` - Fee in basis points (30 = 0.3%)
///
/// # Returns
/// * `Ok(amount_out)` - Output amount (rounded down)
/// * `Err(InvalidAmount)` - If amount_in <= 0
/// * `Err(InsufficientBalance)` - If reserves are 0
///
/// # Example
/// ```rust
/// let out = get_amount_out(100, 1000, 1000, 30)?;
/// assert!(out < 100); // Less due to fee
/// ```
pub fn get_amount_out(...) -> Result<i128, SharedError>
```

### Module Documentation

```rust
//! # Safe Math Module
//!
//! Safe arithmetic operations with overflow/underflow protection.
//!
//! ## Rounding Philosophy (Uniswap V2 Best Practice)
//! - Fees: Round UP to ensure protocol always receives at least 1 stroop
//! - Token output: Round DOWN to protect liquidity pool
//! - XLM output: Round DOWN to protect liquidity pool
```

---

## Quick Reference Card

```rust
// ═══════════════════════════════════════════════════════════════════
// IMPORT FROM ASTRO-CORE (never duplicate!)
// ═══════════════════════════════════════════════════════════════════
use astro_core_shared::math::*;
use astro_core_shared::SharedError;

// ═══════════════════════════════════════════════════════════════════
// FEE CALCULATION (always round up)
// ═══════════════════════════════════════════════════════════════════
let fee = apply_bps_round_up(amount, fee_bps)?;

// ═══════════════════════════════════════════════════════════════════
// SWAP OUTPUT (always round down)
// ═══════════════════════════════════════════════════════════════════
let output = get_amount_out(input, reserve_in, reserve_out, fee_bps)?;

// ═══════════════════════════════════════════════════════════════════
// MINIMUM TRADE VALIDATION
// ═══════════════════════════════════════════════════════════════════
if amount < MIN_TRADE_AMOUNT {
    return Err(Error::AmountBelowMinimum);
}

// ═══════════════════════════════════════════════════════════════════
// LP FEE ACCUMULATION
// ═══════════════════════════════════════════════════════════════════
// BUY: add lp_fee to reserves
// SELL: keep lp_fee in reserves
// Always update k = reserve_0 * reserve_1
```
