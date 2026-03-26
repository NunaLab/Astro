# 🔧 SECURITY FIXES — Priority 1 (BLOCKERS for Mainnet)
**Date**: 2026-03-09
**Status**: ⚠️ REQUIRES IMPLEMENTATION
**Impact**: HIGH - These fixes are REQUIRED before mainnet deployment

---

## 📋 FIXES OVERVIEW

| ID | Vulnerability | Severity | Files Affected | Breaking Change |
|----|---------------|----------|----------------|-----------------|
| #H1 | reward_debt multi-token bug | 🟠 HIGH | astro-core/contracts/shared/src/types/token.rs<br>astro-core/contracts/staking/src/lib.rs | **YES** |
| #H2 | Persistent storage TTL for locks | 🟠 HIGH | astro-core/contracts/locker/src/lib.rs | NO |
| #H3 | Oracle staleness 1 hour | 🟠 HIGH | astro-launchpad/contracts/sac-factory/src/storage.rs | NO |

---

## 🔴 FIX #H1: reward_debt Multi-Token Support

### Problem
`UserStake` has a single `reward_debt: i128` field, but the staking system supports multiple reward tokens. The loop in `stake()`, `unstake()`, and `claim()` overwrites `reward_debt` for each token, causing only the last processed token to have correct debt tracking.

### Current Code (BUGGY)
**File**: `/Users/munay/dev/Astro/astro-core/contracts/shared/src/types/token.rs:80-103`
```rust
/// User stake information
#[contracttype]
#[derive(Clone, Debug)]
pub struct UserStake {
    /// Amount staked
    pub amount: i128,
    /// Timestamp when staked
    pub stake_time: u64,
    /// Last claim timestamp
    pub last_claim_time: u64,
    /// Accumulated reward debt per token (for reward calculation)
    pub reward_debt: i128,  // ❌ SINGLE VALUE - GETS OVERWRITTEN
}

impl UserStake {
    pub fn new(amount: i128, timestamp: u64) -> Self {
        Self {
            amount,
            stake_time: timestamp,
            last_claim_time: timestamp,
            reward_debt: 0,
        }
    }
}
```

**File**: `/Users/munay/dev/Astro/astro-core/contracts/staking/src/lib.rs:153-157`
```rust
// Update reward debts for all reward tokens
for reward_token in reward_tokens.iter() {
    let acc_per_share = Self::get_acc_reward_per_share(&env, &reward_token);
    user_stake.reward_debt = safe_div(safe_mul(new_amount, acc_per_share)?, PRECISION)?;
    // ❌ OVERWRITES on each iteration!
}
```

### Fixed Code (CORRECT)

**File**: `/Users/munay/dev/Astro/astro-core/contracts/shared/src/types/token.rs:80-111`
```rust
use soroban_sdk::{contracttype, Address, Map, String};

/// User stake information
#[contracttype]
#[derive(Clone, Debug)]
pub struct UserStake {
    /// Amount staked
    pub amount: i128,
    /// Timestamp when staked
    pub stake_time: u64,
    /// Last claim timestamp
    pub last_claim_time: u64,
    /// Accumulated reward debt per token (for reward calculation)
    /// Key: reward token address, Value: reward debt for that token
    pub reward_debts: Map<Address, i128>,  // ✅ MAP - One debt per token
}

impl UserStake {
    pub fn new(env: &Env, amount: i128, timestamp: u64) -> Self {
        Self {
            amount,
            stake_time: timestamp,
            last_claim_time: timestamp,
            reward_debts: Map::new(env),  // ✅ Empty map
        }
    }

    /// Get reward debt for a specific token (returns 0 if not set)
    pub fn get_reward_debt(&self, token: &Address) -> i128 {
        self.reward_debts.get(token.clone()).unwrap_or(0)
    }

    /// Set reward debt for a specific token
    pub fn set_reward_debt(&mut self, token: &Address, debt: i128) {
        self.reward_debts.set(token.clone(), debt);
    }
}
```

**File**: `/Users/munay/dev/Astro/astro-core/contracts/staking/src/lib.rs:153-157`
```rust
// Update reward debts for all reward tokens
for reward_token in reward_tokens.iter() {
    let acc_per_share = Self::get_acc_reward_per_share(&env, &reward_token);
    let new_debt = safe_div(safe_mul(new_amount, acc_per_share)?, PRECISION)?;
    user_stake.set_reward_debt(&reward_token, new_debt);  // ✅ Set per token
}
```

**File**: `/Users/munay/dev/Astro/astro-core/contracts/staking/src/lib.rs:203-206` (unstake)
```rust
// Update reward debts
for reward_token in reward_tokens.iter() {
    let acc_per_share = Self::get_acc_reward_per_share(&env, &reward_token);
    let new_debt = safe_div(safe_mul(remaining, acc_per_share)?, PRECISION)?;
    user_stake.set_reward_debt(&reward_token, new_debt);  // ✅ Set per token
}
```

**File**: `/Users/munay/dev/Astro/astro-core/contracts/staking/src/lib.rs:247-251` (claim)
```rust
// Update reward debt
for reward_token in reward_tokens.iter() {
    let acc_per_share = Self::get_acc_reward_per_share(&env, &reward_token);
    let new_debt = safe_div(safe_mul(user_stake.amount, acc_per_share)?, PRECISION)?;
    user_stake.set_reward_debt(&reward_token, new_debt);  // ✅ Set per token
}
```

**File**: `/Users/munay/dev/Astro/astro-core/contracts/staking/src/lib.rs` - Update `calculate_pending()` helper (if exists)
```rust
fn calculate_pending(
    env: &Env,
    user_stake: &UserStake,
    reward_token: &Address,
) -> Result<i128, SharedError> {
    let acc_per_share = Self::get_acc_reward_per_share(env, reward_token);
    let pending_total = safe_div(
        safe_mul(user_stake.amount, acc_per_share)?,
        PRECISION
    )?;
    let reward_debt = user_stake.get_reward_debt(reward_token);  // ✅ Get per token
    safe_sub(pending_total, reward_debt)
}
```

### Migration Notes
⚠️ **BREAKING CHANGE**: Existing staked positions will need migration.

**Migration Strategy**:
1. Before deploying new version:
   - Call `claim()` for all active stakers (distribute all pending rewards)
   - Record all UserStake data
2. Deploy new version
3. For each existing stake:
   - Fetch old UserStake
   - Create new UserStake with reward_debts Map
   - For each reward token: set debt based on current acc_per_share
4. **Alternative**: Add migration function in contract:
```rust
pub fn migrate_user_stake(env: Env, user: Address) -> Result<(), SharedError> {
    let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
    admin.require_auth();

    // Get old stake (will have reward_debt = single value)
    let mut user_stake = Self::get_user_stake(&env, &user);

    // Create new reward_debts map
    let mut reward_debts = Map::new(&env);
    let reward_tokens = Self::get_reward_tokens(&env);

    // Set debt for each token based on current state
    for reward_token in reward_tokens.iter() {
        let acc_per_share = Self::get_acc_reward_per_share(&env, &reward_token);
        let debt = safe_div(safe_mul(user_stake.amount, acc_per_share)?, PRECISION)?;
        reward_debts.set(reward_token.clone(), debt);
    }

    user_stake.reward_debts = reward_debts;
    env.storage().persistent().set(&DataKey::UserStake(user.clone()), &user_stake);

    Ok(())
}
```

### Testing Checklist
- [ ] Test staking with single reward token
- [ ] Test staking with multiple reward tokens (2+ tokens)
- [ ] Test unstaking updates all reward_debts correctly
- [ ] Test claiming updates all reward_debts correctly
- [ ] Test scenario: stake → add TokenA rewards → add TokenB rewards → claim → verify both distributed correctly
- [ ] Verify migration function works for existing stakes

---

## 🔴 FIX #H2: Persistent Storage TTL for Long-Term Locks

### Problem
`LockInfo` is saved to persistent storage without TTL extension. For permanent locks (u64::MAX) and long-term locks (4 years), the default persistent TTL (~200,000 ledgers = 11 days) is insufficient. LP tokens can become permanently inaccessible.

### Current Code (BUGGY)
**File**: `/Users/munay/dev/Astro/astro-core/contracts/locker/src/lib.rs` (various functions)
```rust
env.storage()
    .persistent()
    .set(&DataKey::Lock(lock_id), &lock_info);
// ❌ NO TTL EXTENSION
```

### Fixed Code (CORRECT)

**Add helper function**:
```rust
/// Extend TTL for a lock based on its duration
/// For permanent locks (u64::MAX), use maximum TTL and re-extend periodically
fn extend_lock_ttl(env: &Env, lock_id: u64, lock_info: &LockInfo) {
    let current_time = env.ledger().timestamp();

    // Calculate ledgers until unlock (Stellar: ~5 seconds per ledger)
    let ledgers_to_unlock = if lock_info.unlock_time == u64::MAX {
        // Permanent lock: use maximum TTL (12 months worth)
        LEDGERS_IN_YEAR
    } else {
        let seconds_to_unlock = lock_info.unlock_time.saturating_sub(current_time);
        let ledgers = seconds_to_unlock / 5; // ~5 sec per ledger

        // Add buffer of 30 days
        let buffer = 30 * 24 * 60 * 60 / 5; // 30 days in ledgers
        ledgers + buffer
    };

    // Soroban max TTL: ~12 months (6,307,200 ledgers)
    let max_ttl = 6_307_200_u32;
    let ttl_to_set = if ledgers_to_unlock > max_ttl as u64 {
        max_ttl
    } else {
        ledgers_to_unlock as u32
    };

    // Extend with ttl_to_set as both threshold and extend_to
    env.storage().persistent().extend_ttl(
        &DataKey::Lock(lock_id),
        ttl_to_set,
        ttl_to_set,
    );

    // Also extend UserLocks and TokenLocks if needed
    env.storage().persistent().extend_ttl(
        &DataKey::UserLocks(lock_info.owner.clone()),
        ttl_to_set,
        ttl_to_set,
    );
    env.storage().persistent().extend_ttl(
        &DataKey::TokenLocks(lock_info.lp_token.clone()),
        ttl_to_set,
        ttl_to_set,
    );
}

const LEDGERS_IN_YEAR: u32 = 6_307_200; // ~365 days * 24 hours * 60 min * 60 sec / 5 sec
```

**Update all functions that write LockInfo**:

**In `lock()` function**:
```rust
// Save lock info
env.storage()
    .persistent()
    .set(&DataKey::Lock(lock_id), &lock_info);

// ✅ EXTEND TTL
extend_lock_ttl(&env, lock_id, &lock_info);
```

**In `permanent_lock()` function**:
```rust
// Save lock info
env.storage()
    .persistent()
    .set(&DataKey::Lock(lock_id), &lock_info);

// ✅ EXTEND TTL (will use LEDGERS_IN_YEAR)
extend_lock_ttl(&env, lock_id, &lock_info);
```

**In `extend_lock()` function**:
```rust
// Update lock info
env.storage()
    .persistent()
    .set(&DataKey::Lock(lock_id), &lock_info);

// ✅ RE-EXTEND TTL with new unlock time
extend_lock_ttl(&env, lock_id, &lock_info);
```

**Add periodic TTL refresh function for permanent locks**:
```rust
/// Refresh TTL for a lock (useful for permanent locks to re-extend periodically)
/// Anyone can call this to keep a lock's storage alive
pub fn refresh_lock_ttl(env: Env, lock_id: u64) -> Result<(), SharedError> {
    Self::require_initialized(&env)?;

    let lock_info: LockInfo = env
        .storage()
        .persistent()
        .get(&DataKey::Lock(lock_id))
        .ok_or(SharedError::NotInitialized)?;

    // Re-extend TTL
    extend_lock_ttl(&env, lock_id, &lock_info);

    let events = EventBuilder::new(&env);
    events.publish("locker", "ttl_refreshed", (lock_id, env.ledger().timestamp()));

    Ok(())
}
```

### Testing Checklist
- [ ] Test regular lock (7 days) has appropriate TTL
- [ ] Test long-term lock (1 year) has appropriate TTL
- [ ] Test permanent lock (u64::MAX) has max TTL (LEDGERS_IN_YEAR)
- [ ] Test extend_lock() re-extends TTL correctly
- [ ] Test refresh_lock_ttl() can be called by anyone
- [ ] Test that LockInfo remains accessible after initial TTL would have expired
- [ ] Integration test: Create permanent lock, wait 200k ledgers (simulate), verify still accessible

### Monitoring Recommendation
Add automated cron job to call `refresh_lock_ttl()` for all permanent locks every 6 months to ensure they never expire.

---

## 🔴 FIX #H3: Oracle Staleness Default Reduced to 5 Minutes

### Problem
`DEFAULT_ORACLE_PRICE_MAX_AGE = 3600` (1 hour) is too long for token graduation. XLM/USD can fluctuate significantly in 1 hour, allowing graduation with stale prices (inflated or deflated market cap).

### Current Code (BUGGY)
**File**: `/Users/munay/dev/Astro/astro-launchpad/contracts/sac-factory/src/storage.rs:288`
```rust
const DEFAULT_ORACLE_PRICE_MAX_AGE: u64 = 3600; // 1 hour - TOO HIGH ❌
```

### Fixed Code (CORRECT)
**File**: `/Users/munay/dev/Astro/astro-launchpad/contracts/sac-factory/src/storage.rs:288`
```rust
const DEFAULT_ORACLE_PRICE_MAX_AGE: u64 = 300; // 5 minutes ✅
```

### Additional Enhancements
**Also validate quote asset timestamp** (currently only base asset is checked):

**File**: `/Users/munay/dev/Astro/astro-launchpad/contracts/sac-factory/src/oracle.rs` (or wherever price validation happens)

**Current code**:
```rust
// Validate price staleness
if price.last_updated_base > current_time {
    return Err(ContractError::InvalidOraclePrice);
}
let age = current_time - price.last_updated_base;
if age > max_age {
    return Err(ContractError::StalePriceData);
}
// ❌ Does NOT check last_updated_quote
```

**Fixed code**:
```rust
// Validate price staleness for BOTH base and quote
if price.last_updated_base > current_time || price.last_updated_quote > current_time {
    return Err(ContractError::InvalidOraclePrice);
}

let age_base = current_time - price.last_updated_base;
let age_quote = current_time - price.last_updated_quote;
let max_age_used = age_base.max(age_quote); // Use the older of the two

if max_age_used > max_age {
    return Err(ContractError::StalePriceData);
}
// ✅ Both timestamps checked
```

### Configuration Option
Allow admin to adjust oracle staleness per deployment:

```rust
pub fn update_oracle_config(
    env: Env,
    max_price_age: u64,  // Allow override but cap at 600 (10 min)
) -> Result<(), ContractError> {
    Self::require_owner(&env)?;

    // Cap at 10 minutes maximum
    if max_price_age > 600 {
        return Err(ContractError::InvalidAmount);
    }

    // Minimum 1 minute
    if max_price_age < 60 {
        return Err(ContractError::InvalidAmount);
    }

    env.storage().instance().set(&DataKey::OracleMaxAge, &max_price_age);

    Ok(())
}
```

### Testing Checklist
- [ ] Test graduation rejects price older than 5 minutes
- [ ] Test graduation succeeds with fresh price (<5 min)
- [ ] Test that both base and quote timestamps are validated
- [ ] Test admin can configure oracle max age (within bounds)
- [ ] Test cannot set oracle max age > 10 minutes
- [ ] Integration test: Simulate price that's 5:01 old, verify rejection

---

## 📊 IMPLEMENTATION CHECKLIST

### Pre-Implementation
- [ ] Create feature branch: `fix/security-priority1-blockers`
- [ ] Backup all existing contract state (testnet)
- [ ] Document current UserStake structures for migration

### Implementation Order
1. **FIX #H3** (Oracle staleness) - ✅ Easiest, no breaking changes
2. **FIX #H2** (Lock TTL) - ✅ No breaking changes, just add extend_ttl calls
3. **FIX #H1** (reward_debt) - ⚠️ Breaking change, requires migration

### Testing
- [ ] Run all existing tests: `make test`
- [ ] Add new tests for each fix
- [ ] Run integration tests on testnet
- [ ] Load test with multiple reward tokens (Fix #H1)
- [ ] Long-running test for lock TTL (Fix #H2)

### Deployment (Testnet First)
- [ ] Deploy fixed contracts to testnet
- [ ] Migrate existing UserStakes (if any active stakes)
- [ ] Monitor for 48 hours
- [ ] Verify all locks remain accessible
- [ ] Verify multi-reward distribution works correctly

### Documentation
- [ ] Update CHANGELOG.md with breaking changes
- [ ] Update API documentation
- [ ] Create migration guide for integrators
- [ ] Notify all integrators about UserStake structure change

### Mainnet Deployment (After Testnet Validation)
- [ ] Final code review
- [ ] Security re-audit of changed files
- [ ] Deploy to mainnet
- [ ] Monitor contracts for 7 days post-deployment
- [ ] Have rollback plan ready

---

## 🔐 SECURITY VALIDATION

### After Implementation
- [ ] Verify no new vulnerabilities introduced
- [ ] Run static analysis: `cargo clippy --workspace`
- [ ] Check WASM sizes still < 128KB
- [ ] Audit transaction logs on testnet
- [ ] Verify gas costs haven't increased significantly

### Attack Scenarios to Test
**Fix #H1**:
- [ ] Attacker stakes, admin adds 3 different reward tokens, attacker claims → verify all 3 rewards distributed correctly

**Fix #H2**:
- [ ] User creates permanent lock, wait beyond default TTL, try to access → verify still accessible
- [ ] User creates 4-year lock, extend lock to permanent, verify TTL updated

**Fix #H3**:
- [ ] Attacker attempts graduation with 6-minute-old price → verify rejection
- [ ] Attacker attempts graduation with manipulated quote timestamp → verify rejection

---

## 📈 ESTIMATED IMPACT

| Fix | Complexity | Risk | Deployment Time | Users Affected |
|-----|------------|------|-----------------|----------------|
| #H1 | HIGH (breaking) | HIGH | 4-6 hours (with migration) | All stakers |
| #H2 | MEDIUM | LOW | 1-2 hours | Lock creators only (at creation) |
| #H3 | LOW | LOW | 30 min | Token launchers only |

**Total Estimated Time**: 6-9 hours for full implementation, testing, and deployment.

---

## 🚀 POST-DEPLOYMENT MONITORING

### Metrics to Watch
- Number of successful multi-reward claims (Fix #H1)
- Lock TTL refresh events (Fix #H2)
- Oracle price staleness rejections (Fix #H3)
- Gas consumption changes
- Contract state size growth

### Alerts to Configure
- Alert if any lock's TTL drops below 30 days (Fix #H2)
- Alert if oracle rejections spike > 10/hour (Fix #H3)
- Alert if any UserStake migration fails (Fix #H1)

---

**Report Generated**: 2026-03-09
**Status**: ⚠️ **READY FOR IMPLEMENTATION**
**Next Steps**: Begin with Fix #H3 (easiest), then #H2, then #H1 (most complex)
**Deadline**: **BEFORE MAINNET LAUNCH** (these are BLOCKERS)

---

*This document contains critical security fixes. Treat as confidential.*
