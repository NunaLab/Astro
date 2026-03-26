# Contract Patterns - Astro Ecosystem

> **Centralized architecture patterns** for all Soroban contracts in the Astro ecosystem.

## Table of Contents

1. [Constructor Pattern (CAP-58)](#constructor-pattern-cap-58)
2. [Event Pattern (SDK 25.x)](#event-pattern-sdk-25x)
3. [Storage Pattern](#storage-pattern)
4. [Access Control Pattern](#access-control-pattern)
5. [Pausable Pattern](#pausable-pattern)
6. [TTL Management Pattern](#ttl-management-pattern)
7. [Reentrancy Protection](#reentrancy-protection)

---

## Constructor Pattern (CAP-58)

**Protocol 22+ Feature**: Constructors run atomically with contract deployment, preventing front-running attacks.

### Implementation

```rust
#[contractimpl]
impl MyContract {
    // ════════════════════════════════════════════════════════════════════════
    // CONSTRUCTOR (CAP-58 Protocol 22+)
    // ════════════════════════════════════════════════════════════════════════

    /// Constructor - runs atomically with contract deployment
    /// Prevents front-running attacks during initialization
    pub fn __constructor(env: Env, admin: Address, /* other params */) {
        // Validation (panic on failure - constructor cannot return Result)
        if some_condition {
            panic!("invalid parameter");
        }

        // Initialize storage
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Initialized, &true);

        // Extend TTL
        extend_instance_ttl(&env);

        // Emit event
        let events = EventBuilder::new(&env);
        events.publish("contract", "initialized", (admin.clone(), env.ledger().timestamp()));
    }

    // ════════════════════════════════════════════════════════════════════════
    // LEGACY INITIALIZATION (backwards compatibility)
    // ════════════════════════════════════════════════════════════════════════

    /// Initialize contract (LEGACY - use constructor for new deployments)
    pub fn initialize(env: Env, admin: Address) -> Result<(), SharedError> {
        if env.storage().instance().has(&DataKey::Initialized) {
            return Err(SharedError::AlreadyInitialized);
        }

        // Same logic as constructor...

        Ok(())
    }
}
```

### Deployment with Constructor

```bash
# Old way (two transactions - VULNERABLE to front-running)
stellar contract deploy --wasm contract.wasm
stellar contract invoke --fn initialize --args ...

# New way (atomic - SECURE)
stellar contract deploy --wasm contract.wasm \
  --arg admin:Address=GXXXX... \
  --arg config:StakingConfig='{"min_stake_amount":1000000}'
```

### Contracts Migrated to Constructors

| Contract | Repository | Status |
|----------|------------|--------|
| `factory` | astro-swap | Done |
| `pair` | astro-swap | Done |
| `router` | astro-swap | Done |
| `staking` | astro-swap | Done |
| `oracle` | astro-swap | Done |
| `sac-factory` | astro-launchpad | Done |
| `amm-pair` | astro-launchpad | Done |
| `launchpad-token` | astro-launchpad | Done |
| `staking-pool` | astro-launchpad | Done |
| `treasury-vault` | astro-launchpad | Done |
| `fee-distributor` | astro-launchpad | Done |
| `liquidity-locker` | astro-launchpad | Done |

---

## Event Pattern (SDK 25.x)

**SDK 25.x deprecates** `env.events().publish()`. Use `#[contractevent]` macro instead.

### Event Struct Definition

```rust
use soroban_sdk::{contractevent, Env};

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct InitializedEvent {
    #[topic]
    pub admin: Address,
    pub timestamp: u64,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DepositEvent {
    #[topic]
    pub token: Address,
    #[topic]
    pub from: Address,
    pub amount: i128,
}
```

### Emitting Events

```rust
// New way (SDK 25.x)
InitializedEvent {
    admin: admin.clone(),
    timestamp: env.ledger().timestamp(),
}
.publish(&env);

// Legacy way (still works via EventBuilder)
let events = EventBuilder::new(&env);
events.publish("contract", "custom_event", (param1, param2));
```

---

## Storage Pattern

### DataKey Enum

```rust
#[contracttype]
#[derive(Clone, Debug)]
pub enum DataKey {
    // Instance storage (contract-level, bumped together)
    Admin,
    Config,
    Initialized,
    Paused,

    // Persistent storage (per-item TTL)
    UserStake(Address),
    TokenBalance(Address),

    // Temporary storage (single ledger)
    Nonce(Address),
}
```

### Storage Access

```rust
// Instance storage - use for contract-level config
env.storage().instance().set(&DataKey::Admin, &admin);
env.storage().instance().get::<DataKey, Address>(&DataKey::Admin);

// Persistent storage - use for user data
env.storage().persistent().set(&DataKey::UserStake(user.clone()), &stake);
env.storage().persistent().get::<DataKey, UserStake>(&DataKey::UserStake(user));

// Temporary storage - use for single-ledger data
env.storage().temporary().set(&DataKey::Nonce(user), &nonce);
```

---

## Access Control Pattern

```rust
fn require_admin(env: &Env) -> Result<(), SharedError> {
    let admin: Address = env.storage().instance()
        .get(&DataKey::Admin)
        .ok_or(SharedError::NotInitialized)?;

    admin.require_auth();
    Ok(())
}

fn require_initialized(env: &Env) -> Result<(), SharedError> {
    let initialized: bool = env.storage().instance()
        .get(&DataKey::Initialized)
        .unwrap_or(false);

    if !initialized {
        return Err(SharedError::NotInitialized);
    }
    Ok(())
}
```

---

## Pausable Pattern

```rust
fn require_not_paused(env: &Env) -> Result<(), SharedError> {
    let paused: bool = env.storage().instance()
        .get(&DataKey::Paused)
        .unwrap_or(false);

    if paused {
        return Err(SharedError::ContractPaused);
    }
    Ok(())
}

// Admin function to pause/unpause
pub fn set_paused(env: Env, paused: bool) -> Result<(), SharedError> {
    Self::require_admin(&env)?;

    env.storage().instance().set(&DataKey::Paused, &paused);

    let events = EventBuilder::new(&env);
    events.publish("contract", "paused", (paused, env.ledger().timestamp()));

    Ok(())
}
```

---

## TTL Management Pattern

Use `extend_instance_ttl` from `astro-core-shared` for consistent TTL management.

```rust
use astro_core_shared::types::extend_instance_ttl;

// Call after any state-changing operation
pub fn some_operation(env: Env) -> Result<(), SharedError> {
    // ... operation logic ...

    extend_instance_ttl(&env);  // Extends TTL to ~1 year
    Ok(())
}
```

---

## Reentrancy Protection

While Soroban's design makes traditional reentrancy attacks difficult, we use RAII guards for additional safety.

```rust
// From astroswap-shared/reentrancy.rs
pub struct ReentrancyGuard<'a> {
    env: &'a Env,
}

impl<'a> ReentrancyGuard<'a> {
    pub fn new(env: &'a Env) -> Result<Self, Error> {
        if is_locked(env) {
            return Err(Error::ReentrancyLocked);
        }
        set_locked(env, true);
        Ok(Self { env })
    }
}

impl Drop for ReentrancyGuard<'_> {
    fn drop(&mut self) {
        set_locked(self.env, false);
    }
}

// Usage
pub fn swap(env: Env, ...) -> Result<i128, Error> {
    let _guard = ReentrancyGuard::new(&env)?;

    // Safe to execute - lock is automatically released on function exit
    // ...
}
```

---

## ZK Primitives (Protocol 25)

Protocol 25 introduces BN254 curves and Poseidon hash for ZK proofs.

```rust
use astro_core_shared::zk::{
    verify_groth16_proof,
    poseidon_hash,
    create_commitment,
    create_nullifier,
    ConfidentialSwapInputs,
};

// Verify a ZK proof
let valid = verify_groth16_proof(&env, &proof, &public_inputs)?;

// Create commitment for confidential amounts
let commitment = create_commitment(&env, amount, &blinding_factor);
```

---

## Best Practices Summary

1. **Always use constructors** for new deployments (prevents front-running)
2. **Keep legacy `initialize()`** for backwards compatibility
3. **Use `#[contractevent]`** for type-safe events
4. **Call `extend_instance_ttl()`** after state changes
5. **Use `astro-core-shared`** for math, types, and utilities
6. **Follow the DataKey pattern** for organized storage
7. **Implement pausable** for emergency stops
8. **Add reentrancy guards** for external calls

---

*Last updated: 2026-03-06*
