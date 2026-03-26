# Arquitectura Integrada: Astro Ecosystem

> **Fecha**: 26 Noviembre 2025
> **Versión**: 2.0
> **Estado**: Propuesta de Mejora

---

## Resumen Ejecutivo

Este documento define la arquitectura integrada entre **Astro-Shiba** (Launchpad) y **AstroSwap** (DEX), optimizando modularidad, escalabilidad y robustez.

---

## 1. Visión General del Ecosistema

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          ASTRO ECOSYSTEM                                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌──────────────────────────────┐      ┌──────────────────────────────┐        │
│  │      ASTRO-SHIBA             │      │        ASTROSWAP             │        │
│  │      (Launchpad)             │      │          (DEX)               │        │
│  │                              │      │                              │        │
│  │  ┌────────────────────┐      │      │  ┌────────────────────┐      │        │
│  │  │   SAC Factory      │──────┼──────┼─▶│     Bridge         │      │        │
│  │  │  (Bonding Curves)  │      │      │  │  (Graduation)      │      │        │
│  │  └────────────────────┘      │      │  └─────────┬──────────┘      │        │
│  │           │                  │      │            │                 │        │
│  │           ▼                  │      │            ▼                 │        │
│  │  ┌────────────────────┐      │      │  ┌────────────────────┐      │        │
│  │  │  Fee Distributor   │      │      │  │     Factory        │      │        │
│  │  │   (NEW - Split)    │      │      │  │  (Create Pairs)    │      │        │
│  │  └────────────────────┘      │      │  └────────────────────┘      │        │
│  │     │      │      │          │      │            │                 │        │
│  │     ▼      ▼      ▼          │      │            ▼                 │        │
│  │  ┌────┐ ┌────┐ ┌────┐        │      │  ┌────────────────────┐      │        │
│  │  │Trs.│ │Stk.│ │Burn│        │      │  │   Pair (AMM)       │      │        │
│  │  │50% │ │30% │ │20% │        │      │  │   x * y = k        │      │        │
│  │  └────┘ └────┘ └────┘        │      │  └────────────────────┘      │        │
│  │                              │      │            │                 │        │
│  └──────────────────────────────┘      │            ▼                 │        │
│                                        │  ┌────────────────────┐      │        │
│        SHARED INFRASTRUCTURE           │  │      Router        │      │        │
│  ┌──────────────────────────────┐      │  │   (Multi-hop)      │      │        │
│  │  ┌────────┐  ┌────────────┐  │      │  └────────────────────┘      │        │
│  │  │ ASTRO  │  │  Treasury  │  │      │            │                 │        │
│  │  │ Token  │  │   Vault    │  │      │            ▼                 │        │
│  │  └────────┘  └────────────┘  │      │  ┌────────────────────┐      │        │
│  │  ┌────────┐  ┌────────────┐  │      │  │     Staking        │      │        │
│  │  │Liquidity│ │ Aggregator │  │      │  │   (LP Rewards)     │      │        │
│  │  │ Locker │  │   (SOR)    │  │      │  └────────────────────┘      │        │
│  │  └────────┘  └────────────┘  │      │                              │        │
│  └──────────────────────────────┘      └──────────────────────────────┘        │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Contratos Actuales vs Propuestos

### 2.1 Estado Actual

| Proyecto | Contrato | Estado | Ubicación |
|----------|----------|--------|-----------|
| **Astro-Shiba** | SAC Factory | ✅ Deployed | `contracts/sac-factory/` |
| **Astro-Shiba** | Treasury Vault | ✅ Deployed | `contracts/treasury-vault/` |
| **Astro-Shiba** | AMM Pair | ✅ Código | `contracts/amm-pair/` |
| **Astro-Shiba** | ASTRO Token | ✅ Código | `contracts/astro-token/` |
| **AstroSwap** | Factory | ✅ Código | `contracts/factory/` |
| **AstroSwap** | Pair | ✅ Código | `contracts/pair/` |
| **AstroSwap** | Router | ✅ Código | `contracts/router/` |
| **AstroSwap** | Staking | ✅ Código | `contracts/staking/` |
| **AstroSwap** | Aggregator | ✅ Código | `contracts/aggregator/` |
| **AstroSwap** | Bridge | ✅ Código | `contracts/bridge/` |

### 2.2 Contratos Propuestos (Nuevos)

| Contrato | Propósito | Prioridad |
|----------|-----------|-----------|
| **Fee Distributor** | Distribuye fees automáticamente (50/30/20) | ALTA |
| **Staking Pool** | Multi-token rewards para holders | ALTA |
| **Liquidity Locker** | Lock LP tokens con timelock | MEDIA |
| **Governance** | Votación on-chain para parámetros | BAJA |

---

## 3. Flujo de Graduación Mejorado

### 3.1 Flujo Actual (SAC Factory interno)

```
Token Launch → Bonding Curve → $69k threshold → graduate_to_amm()
                                                      │
                    ┌─────────────────────────────────┘
                    │
                    ▼
            Deploy AMM interno (amm-pair)
            75% XLM/TOKEN + 23% ASTRO/TOKEN + 2% burn
```

### 3.2 Flujo Propuesto (Integración AstroSwap)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    TOKEN GRADUATION FLOW v2                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  FASE 1: BONDING CURVE (Astro-Shiba)                               │
│  ┌─────────────────────────────────────────────────────────┐        │
│  │  Usuario: launch_token() → Token en bonding curve       │        │
│  │  Usuario: buy() / sell() → Precio dinámico              │        │
│  │  xlm_raised acumula hasta threshold                     │        │
│  └─────────────────────────────────────────────────────────┘        │
│                           │                                         │
│                           ▼ (xlm_raised >= 10,000 XLM)             │
│                                                                     │
│  FASE 2: GRADUACIÓN (Cross-Contract)                               │
│  ┌─────────────────────────────────────────────────────────┐        │
│  │  SAC Factory detecta threshold                          │        │
│  │           │                                             │        │
│  │           ▼                                             │        │
│  │  ┌─────────────────────────────────────────────────┐   │        │
│  │  │  OPCIÓN A: AMM Interno (actual)                 │   │        │
│  │  │  - Deploy amm-pair propio                       │   │        │
│  │  │  - 75/23/2 allocation                           │   │        │
│  │  │  - LP tokens burned en factory                  │   │        │
│  │  └─────────────────────────────────────────────────┘   │        │
│  │                      OR                                 │        │
│  │  ┌─────────────────────────────────────────────────┐   │        │
│  │  │  OPCIÓN B: AstroSwap DEX (propuesto)            │   │        │
│  │  │                                                 │   │        │
│  │  │  1. SAC Factory → Bridge.graduate_token()       │   │        │
│  │  │     ├─ Transfer tokens + XLM to Bridge          │   │        │
│  │  │     └─ metadata: name, symbol, creator          │   │        │
│  │  │                                                 │   │        │
│  │  │  2. Bridge → AstroSwap Factory.create_pair()    │   │        │
│  │  │     └─ Crea par XLM/TOKEN                       │   │        │
│  │  │                                                 │   │        │
│  │  │  3. Bridge → Pair.deposit()                     │   │        │
│  │  │     └─ Añade liquidez inicial                   │   │        │
│  │  │                                                 │   │        │
│  │  │  4. Bridge → Staking.create_pool()              │   │        │
│  │  │     └─ Pool de rewards para LPs                 │   │        │
│  │  │                                                 │   │        │
│  │  │  5. LP tokens quedan en Bridge (locked)         │   │        │
│  │  └─────────────────────────────────────────────────┘   │        │
│  └─────────────────────────────────────────────────────────┘        │
│                           │                                         │
│                           ▼                                         │
│                                                                     │
│  FASE 3: TRADING EN DEX (AstroSwap)                                │
│  ┌─────────────────────────────────────────────────────────┐        │
│  │  Token tradeable via:                                   │        │
│  │  - Router.swap_exact_tokens_for_tokens()                │        │
│  │  - Aggregator para mejor precio (multi-DEX)             │        │
│  │  - Staking para LP rewards                              │        │
│  └─────────────────────────────────────────────────────────┘        │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 4. Fee Distributor Contract (NUEVO)

### 4.1 Propósito

Recibe TODOS los fees del protocolo y los distribuye automáticamente:
- **50%** → Treasury Vault (operaciones, desarrollo)
- **30%** → Staking Pool (rewards para stakers)
- **20%** → ASTRO Burn (deflación)

### 4.2 Arquitectura Modular

```
contracts/fee-distributor/
├── Cargo.toml
└── src/
    ├── lib.rs              # Entry point
    ├── types/
    │   ├── mod.rs
    │   ├── errors.rs       # TreasuryError con contracterror
    │   ├── storage.rs      # DataKey enums
    │   └── config.rs       # DistributionConfig struct
    ├── modules/
    │   ├── mod.rs
    │   ├── distribution.rs # Lógica de split
    │   ├── access.rs       # RBAC
    │   └── events.rs       # Eventos tipados
    └── tests/
        └── mod.rs
```

### 4.3 Interface Propuesta

```rust
#[contract]
pub struct FeeDistributor;

#[contractimpl]
impl FeeDistributor {
    // ══════════════════════════════════════════════════════════════
    // INITIALIZATION
    // ══════════════════════════════════════════════════════════════

    /// Initialize with distribution config
    pub fn initialize(
        env: Env,
        admin: Address,
        config: DistributionConfig,
    ) -> Result<(), FeeError>;

    // ══════════════════════════════════════════════════════════════
    // CORE FUNCTIONS
    // ══════════════════════════════════════════════════════════════

    /// Receive and distribute fees for a token
    /// Called by SAC Factory after buy/sell
    pub fn distribute(
        env: Env,
        token: Address,
        amount: i128,
    ) -> Result<DistributionResult, FeeError>;

    /// Batch distribute multiple tokens
    pub fn distribute_batch(
        env: Env,
        distributions: Vec<(Address, i128)>,
    ) -> Result<Vec<DistributionResult>, FeeError>;

    /// Claim accumulated rewards (for staking integration)
    pub fn claim_staking_rewards(
        env: Env,
        token: Address,
    ) -> Result<i128, FeeError>;

    // ══════════════════════════════════════════════════════════════
    // ADMIN FUNCTIONS
    // ══════════════════════════════════════════════════════════════

    /// Update distribution percentages (Owner only)
    pub fn update_config(
        env: Env,
        admin: Address,
        config: DistributionConfig,
    ) -> Result<(), FeeError>;

    /// Update recipient addresses (Owner only)
    pub fn set_treasury(env: Env, admin: Address, treasury: Address) -> Result<(), FeeError>;
    pub fn set_staking_pool(env: Env, admin: Address, pool: Address) -> Result<(), FeeError>;
    pub fn set_burn_address(env: Env, admin: Address, burn: Address) -> Result<(), FeeError>;

    /// Pause/unpause distribution
    pub fn pause(env: Env, admin: Address) -> Result<(), FeeError>;
    pub fn unpause(env: Env, admin: Address) -> Result<(), FeeError>;

    // ══════════════════════════════════════════════════════════════
    // VIEW FUNCTIONS
    // ══════════════════════════════════════════════════════════════

    pub fn get_config(env: Env) -> DistributionConfig;
    pub fn get_pending_distribution(env: Env, token: Address) -> i128;
    pub fn get_total_distributed(env: Env) -> TotalDistributed;
    pub fn get_distribution_history(env: Env, token: Address, limit: u32) -> Vec<DistributionEvent>;
}

// ══════════════════════════════════════════════════════════════════
// TYPES
// ══════════════════════════════════════════════════════════════════

#[contracttype]
pub struct DistributionConfig {
    pub treasury_vault: Address,      // Recipient 50%
    pub staking_pool: Address,        // Recipient 30%
    pub burn_address: Address,        // Recipient 20% (or dead address)
    pub treasury_bps: u32,            // 5000 = 50%
    pub staking_bps: u32,             // 3000 = 30%
    pub burn_bps: u32,                // 2000 = 20%
    pub min_distribution: i128,       // Minimum amount to trigger distribution
}

#[contracttype]
pub struct DistributionResult {
    pub token: Address,
    pub total_amount: i128,
    pub treasury_amount: i128,
    pub staking_amount: i128,
    pub burn_amount: i128,
    pub timestamp: u64,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum FeeError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    Unauthorized = 3,
    InvalidConfig = 4,
    InvalidAmount = 5,
    ContractPaused = 6,
    TransferFailed = 7,
    BelowMinimum = 8,
}
```

---

## 5. Staking Pool Contract (NUEVO)

### 5.1 Propósito

Permite a usuarios stakear ASTRO token y recibir rewards de múltiples tokens (fees distribuidos).

### 5.2 Interface Propuesta

```rust
#[contract]
pub struct StakingPool;

#[contractimpl]
impl StakingPool {
    // ══════════════════════════════════════════════════════════════
    // INITIALIZATION
    // ══════════════════════════════════════════════════════════════

    pub fn initialize(
        env: Env,
        admin: Address,
        stake_token: Address,        // ASTRO token
        fee_distributor: Address,    // Source of rewards
    ) -> Result<(), StakingError>;

    // ══════════════════════════════════════════════════════════════
    // USER FUNCTIONS
    // ══════════════════════════════════════════════════════════════

    /// Stake ASTRO tokens
    pub fn stake(
        env: Env,
        user: Address,
        amount: i128,
    ) -> Result<(), StakingError>;

    /// Unstake ASTRO tokens (with optional lock period)
    pub fn unstake(
        env: Env,
        user: Address,
        amount: i128,
    ) -> Result<(), StakingError>;

    /// Claim all pending rewards
    pub fn claim(
        env: Env,
        user: Address,
    ) -> Result<Vec<(Address, i128)>, StakingError>;  // (token, amount)

    /// Claim rewards for specific token
    pub fn claim_token(
        env: Env,
        user: Address,
        reward_token: Address,
    ) -> Result<i128, StakingError>;

    /// Compound: claim rewards and restake if reward is ASTRO
    pub fn compound(
        env: Env,
        user: Address,
    ) -> Result<i128, StakingError>;

    // ══════════════════════════════════════════════════════════════
    // REWARD MANAGEMENT (called by Fee Distributor)
    // ══════════════════════════════════════════════════════════════

    /// Add rewards to the pool (only Fee Distributor)
    pub fn add_rewards(
        env: Env,
        caller: Address,
        token: Address,
        amount: i128,
    ) -> Result<(), StakingError>;

    // ══════════════════════════════════════════════════════════════
    // VIEW FUNCTIONS
    // ══════════════════════════════════════════════════════════════

    pub fn get_stake(env: Env, user: Address) -> UserStake;
    pub fn get_pending_rewards(env: Env, user: Address) -> Vec<(Address, i128)>;
    pub fn total_staked(env: Env) -> i128;
    pub fn get_reward_tokens(env: Env) -> Vec<Address>;
    pub fn get_apr(env: Env, reward_token: Address) -> i128;  // basis points
}

#[contracttype]
pub struct UserStake {
    pub amount: i128,
    pub stake_time: u64,
    pub last_claim_time: u64,
    pub reward_debt: Map<Address, i128>,  // Per-token reward debt
}
```

---

## 6. Liquidity Locker Contract (NUEVO)

### 6.1 Propósito

Bloquea LP tokens por tiempo definido, dando confianza a inversores (anti-rug).

### 6.2 Interface Propuesta

```rust
#[contract]
pub struct LiquidityLocker;

#[contractimpl]
impl LiquidityLocker {
    pub fn initialize(env: Env, admin: Address) -> Result<(), LockerError>;

    /// Lock LP tokens
    pub fn lock(
        env: Env,
        owner: Address,
        lp_token: Address,
        amount: i128,
        unlock_time: u64,      // Unix timestamp
    ) -> Result<u64, LockerError>;  // Returns lock_id

    /// Unlock after time passes
    pub fn unlock(
        env: Env,
        owner: Address,
        lock_id: u64,
    ) -> Result<i128, LockerError>;

    /// Extend lock period (only longer)
    pub fn extend_lock(
        env: Env,
        owner: Address,
        lock_id: u64,
        new_unlock_time: u64,
    ) -> Result<(), LockerError>;

    /// Transfer lock ownership
    pub fn transfer_lock(
        env: Env,
        owner: Address,
        lock_id: u64,
        new_owner: Address,
    ) -> Result<(), LockerError>;

    // View functions
    pub fn get_lock(env: Env, lock_id: u64) -> Option<LockInfo>;
    pub fn get_locks_by_owner(env: Env, owner: Address) -> Vec<LockInfo>;
    pub fn get_locks_by_token(env: Env, token: Address) -> Vec<LockInfo>;
    pub fn is_unlockable(env: Env, lock_id: u64) -> bool;
}

#[contracttype]
pub struct LockInfo {
    pub id: u64,
    pub owner: Address,
    pub lp_token: Address,
    pub amount: i128,
    pub lock_time: u64,
    pub unlock_time: u64,
    pub unlocked: bool,
}
```

---

## 7. Integración SAC Factory ↔ AstroSwap

### 7.1 Modificaciones a SAC Factory

```rust
// Nuevo storage key
enum InstanceKey {
    // ... existing ...
    AstroSwapBridge,        // Address del Bridge contract
    UseAstroSwapDex,        // bool: usar DEX externo o AMM interno
}

// Nueva función para configurar
pub fn set_astroswap_config(
    env: Env,
    admin: Address,
    bridge_address: Address,
    use_external_dex: bool,
) -> Result<(), Error>;

// Modificar graduate_to_amm() para soportar ambas opciones
fn graduate_to_amm(env: &Env, token_info: &mut TokenInfo) -> Result<(), Error> {
    let use_external = storage::get_use_astroswap_dex(env);

    if use_external {
        // OPCIÓN B: Usar AstroSwap DEX
        Self::graduate_to_astroswap(env, token_info)
    } else {
        // OPCIÓN A: Usar AMM interno (código actual)
        Self::graduate_to_internal_amm(env, token_info)
    }
}

fn graduate_to_astroswap(env: &Env, token_info: &mut TokenInfo) -> Result<(), Error> {
    let bridge_address = storage::get_astroswap_bridge(env)?;
    let bridge_client = BridgeClient::new(env, &bridge_address);

    // Preparar tokens y XLM para transferir al bridge
    let xlm_amount = token_info.xlm_raised;
    let token_amount = token_info.bonding_curve.tokens_remaining;

    // Mint tokens al factory para transferir
    let token_client = token::StellarAssetClient::new(env, &token_info.token_address);
    token_client.mint(&env.current_contract_address(), &token_amount);

    // Transferir a bridge
    let xlm_client = token::Client::new(env, &Self::get_xlm_token_address(env));
    xlm_client.transfer(&env.current_contract_address(), &bridge_address, &xlm_amount);
    token_client.transfer(&env.current_contract_address(), &bridge_address, &token_amount);

    // Llamar graduación en bridge
    let graduated = bridge_client.graduate_token(
        &token_info.token_address,
        token_amount,
        xlm_amount,
        TokenMetadata {
            name: token_info.name.clone(),
            symbol: token_info.symbol.clone(),
            creator: token_info.creator.clone(),
            // ...
        },
    )?;

    // Guardar dirección del par
    env.storage().persistent().set(
        &PersistentKey::AmmPairAddress(token_info.token_address.clone()),
        &graduated.pair,
    );

    // Marcar como graduado
    token_info.status = TokenStatus::Graduated;

    events::token_graduated_to_astroswap(
        env,
        &token_info.token_address,
        &graduated.pair,
        xlm_amount,
    );

    Ok(())
}
```

### 7.2 Modificaciones al Bridge (AstroSwap)

```rust
// Agregar soporte para launchpad externo
pub fn set_external_launchpad(
    env: Env,
    admin: Address,
    launchpad: Address,
) -> Result<(), BridgeError>;

// Verificar que caller es launchpad autorizado
fn require_launchpad(env: &Env, caller: &Address) -> Result<(), BridgeError> {
    let authorized = env.storage().instance().get::<_, Address>(&DataKey::Launchpad)?;
    if *caller != authorized {
        return Err(BridgeError::Unauthorized);
    }
    caller.require_auth();
    Ok(())
}
```

---

## 8. Shared Types Library

### 8.1 Crear Biblioteca Compartida

```
Astro/
├── contracts-shared/           # NUEVO: tipos compartidos
│   ├── Cargo.toml
│   └── src/
│       ├── lib.rs
│       ├── errors.rs          # Errores comunes
│       ├── types.rs           # Tipos compartidos
│       ├── interfaces.rs      # Traits para cross-contract
│       ├── math.rs            # Safe math
│       └── events.rs          # Eventos estándar
```

### 8.2 Contenido

```rust
// contracts-shared/src/lib.rs
#![no_std]

pub mod errors;
pub mod types;
pub mod interfaces;
pub mod math;
pub mod events;

pub use errors::*;
pub use types::*;
pub use interfaces::*;
pub use math::*;
pub use events::*;
```

```rust
// contracts-shared/src/types.rs
use soroban_sdk::{contracttype, Address, String};

/// Token metadata compartido entre proyectos
#[contracttype]
#[derive(Clone, Debug)]
pub struct TokenMetadata {
    pub name: String,
    pub symbol: String,
    pub decimals: u32,
    pub creator: Address,
    pub total_supply: i128,
}

/// Estado de token en el ecosistema
#[contracttype]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum TokenLifecycle {
    Bonding = 0,           // En bonding curve
    GraduatedInternal = 1, // Graduado a AMM interno
    GraduatedDex = 2,      // Graduado a AstroSwap
    Deprecated = 3,        // Obsoleto
}

/// Información de graduación
#[contracttype]
#[derive(Clone, Debug)]
pub struct GraduationInfo {
    pub token: Address,
    pub pair_address: Address,
    pub staking_pool_id: Option<u32>,
    pub initial_price: i128,
    pub graduation_time: u64,
    pub xlm_locked: i128,
    pub tokens_locked: i128,
}

/// Configuración de fees estándar
#[contracttype]
#[derive(Clone, Debug)]
pub struct FeeConfiguration {
    pub protocol_fee_bps: u32,  // Max 100 (1%)
    pub lp_fee_bps: u32,        // Max 100 (1%)
    pub treasury: Address,
}
```

```rust
// contracts-shared/src/interfaces.rs
use soroban_sdk::{Address, Env, Vec};
use crate::types::*;

/// Interface para cualquier AMM Pair
pub trait IAmmPair {
    fn get_reserves(&self) -> (i128, i128);
    fn swap(&self, user: &Address, token_in: &Address, amount_in: i128, min_out: i128) -> i128;
    fn deposit(&self, user: &Address, amount_0: i128, amount_1: i128) -> (i128, i128, i128);
    fn withdraw(&self, user: &Address, shares: i128) -> (i128, i128);
}

/// Interface para Fee Receiver
pub trait IFeeReceiver {
    fn receive_fee(&self, token: &Address, amount: i128);
}

/// Interface para Staking
pub trait IStaking {
    fn stake(&self, user: &Address, amount: i128);
    fn unstake(&self, user: &Address, amount: i128);
    fn claim(&self, user: &Address) -> Vec<(Address, i128)>;
    fn add_rewards(&self, token: &Address, amount: i128);
}
```

```rust
// contracts-shared/src/math.rs
use soroban_sdk::contracterror;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum MathError {
    Overflow = 1,
    Underflow = 2,
    DivisionByZero = 3,
}

pub const PRECISION: i128 = 1_000_000_000_000_000_000; // 1e18
pub const BPS_DENOMINATOR: i128 = 10_000;

#[inline]
pub fn safe_add(a: i128, b: i128) -> Result<i128, MathError> {
    a.checked_add(b).ok_or(MathError::Overflow)
}

#[inline]
pub fn safe_sub(a: i128, b: i128) -> Result<i128, MathError> {
    a.checked_sub(b).ok_or(MathError::Underflow)
}

#[inline]
pub fn safe_mul(a: i128, b: i128) -> Result<i128, MathError> {
    a.checked_mul(b).ok_or(MathError::Overflow)
}

#[inline]
pub fn safe_div(a: i128, b: i128) -> Result<i128, MathError> {
    if b == 0 {
        return Err(MathError::DivisionByZero);
    }
    a.checked_div(b).ok_or(MathError::Overflow)
}

#[inline]
pub fn apply_bps(amount: i128, bps: u32) -> Result<i128, MathError> {
    safe_div(safe_mul(amount, bps as i128)?, BPS_DENOMINATOR)
}
```

---

## 9. Backend Integration

### 9.1 Unified Indexer Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    UNIFIED EVENT INDEXER                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────┐       ┌─────────────────┐                     │
│  │  Astro-Shiba    │       │   AstroSwap     │                     │
│  │  Contracts      │       │   Contracts     │                     │
│  │  - SAC Factory  │       │   - Factory     │                     │
│  │  - Treasury     │       │   - Pairs       │                     │
│  │  - Fee Dist.    │       │   - Router      │                     │
│  └────────┬────────┘       └────────┬────────┘                     │
│           │                         │                               │
│           └────────────┬────────────┘                               │
│                        │                                            │
│                        ▼                                            │
│           ┌────────────────────────┐                               │
│           │   Stellar RPC Listener │                               │
│           │   (Single instance)    │                               │
│           └────────────┬───────────┘                               │
│                        │                                            │
│           ┌────────────┴───────────┐                               │
│           │                        │                                │
│           ▼                        ▼                                │
│   ┌───────────────┐        ┌───────────────┐                       │
│   │ Launchpad DB  │        │   DEX DB      │                       │
│   │ (PostgreSQL)  │        │ (PostgreSQL)  │                       │
│   └───────┬───────┘        └───────┬───────┘                       │
│           │                        │                                │
│           └────────────┬───────────┘                               │
│                        │                                            │
│                        ▼                                            │
│           ┌────────────────────────┐                               │
│           │   Unified GraphQL API  │                               │
│           │   (Apollo Federation)  │                               │
│           └────────────────────────┘                               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 9.2 Event Types para Indexar

```typescript
// Eventos de Astro-Shiba
interface LaunchpadEvents {
  TokenLaunched: { creator, token, name, symbol, timestamp }
  TokensBought: { buyer, token, xlm_amount, tokens_received, price }
  TokensSold: { seller, token, tokens_sold, xlm_received, price }
  TokenGraduated: { token, xlm_raised, pair_address, destination: 'internal' | 'astroswap' }
  FeeDistributed: { token, treasury_amount, staking_amount, burn_amount }
}

// Eventos de AstroSwap
interface DexEvents {
  PairCreated: { token0, token1, pair, creator }
  Swap: { pair, sender, token_in, token_out, amount_in, amount_out }
  LiquidityAdded: { pair, sender, amount0, amount1, shares }
  LiquidityRemoved: { pair, sender, shares, amount0, amount1 }
  TokenGraduatedFromLaunchpad: { token, launchpad, pair, initial_liquidity }
}
```

---

## 10. Contract IDs y Deployment Plan

### 10.1 Testnet Contract IDs

| Contrato | Address | Proyecto |
|----------|---------|----------|
| SAC Factory | `CC3OFGFRFYZ4XN5AWTQNSZBEA4AP62GKHYF6YUFSMM2B4A6VUQLU3ZPV` | Astro-Shiba |
| Treasury Vault | `CC7ELL5DQD5QAVIR2HAY2X7FIXQJDDCT3IOGIAHYHFJGRYE3AMAYY3L7` | Astro-Shiba |
| AstroSwap Factory | `CDKZ4GWKTYA5SAW3MWEOSFCFXVPKATWXVZE2YKC3ADRN2O37Y5QTCAB3` | AstroSwap |
| AstroSwap Router | `CDRMQNYL56H6T2Y7K42RETRYAES5NWY3LXPH32BAHNQYSOA5ON66MLHN` | AstroSwap |
| Fee Distributor | **TBD** | Shared |
| Staking Pool | **TBD** | Shared |
| Liquidity Locker | **TBD** | Shared |
| Bridge | **TBD** | AstroSwap |

### 10.2 Deployment Order

```
FASE 1: Preparación (1 semana)
├─ [ ] Crear contracts-shared library
├─ [ ] Actualizar Cargo.toml de todos los contratos para usar shared
├─ [ ] Refactorizar Treasury Vault con nuevos patrones
└─ [ ] Tests unitarios

FASE 2: Fee Distribution (1 semana)
├─ [ ] Implementar Fee Distributor contract
├─ [ ] Deploy a testnet
├─ [ ] Actualizar SAC Factory para usar Fee Distributor
├─ [ ] Integration tests
└─ [ ] Actualizar frontend

FASE 3: Staking (1 semana)
├─ [ ] Implementar Staking Pool contract
├─ [ ] Conectar con Fee Distributor
├─ [ ] Deploy a testnet
├─ [ ] UI de staking
└─ [ ] Tests E2E

FASE 4: Integración AstroSwap (2 semanas)
├─ [ ] Deploy Bridge contract en AstroSwap
├─ [ ] Configurar SAC Factory para usar Bridge
├─ [ ] Tests de graduación cross-project
├─ [ ] Actualizar indexers
└─ [ ] UI unificada

FASE 5: Liquidity Locker (1 semana)
├─ [ ] Implementar Liquidity Locker
├─ [ ] Integrar con graduation flow
├─ [ ] UI para mostrar locks
└─ [ ] Audit de seguridad
```

---

## 11. Resumen de Mejoras

| Área | Antes | Después |
|------|-------|---------|
| **Fee Distribution** | Manual, solo treasury | Automático 50/30/20 |
| **Staking** | No existe | Multi-token rewards |
| **Liquidity Lock** | LP burned en factory | Timelock transparente |
| **Graduation** | Solo AMM interno | Opción AMM interno o AstroSwap |
| **Shared Code** | Duplicado | Biblioteca compartida |
| **Error Handling** | `panic!` en algunos | `contracterror` everywhere |
| **Modularidad** | Monolítico (Treasury) | Módulos separados |
| **Indexing** | Separados | Unificado con Federation |

---

## 12. Checklist de Implementación

### Contratos
- [ ] contracts-shared library
- [ ] Fee Distributor
- [ ] Staking Pool
- [ ] Liquidity Locker
- [ ] Refactor Treasury Vault
- [ ] Update SAC Factory graduation
- [ ] Deploy AstroSwap Bridge

### Backend
- [ ] Unified indexer listener
- [ ] GraphQL Federation setup
- [ ] New event handlers
- [ ] Database migrations

### Frontend
- [ ] Staking UI (Astro-Shiba)
- [ ] Lock info display
- [ ] Cross-project token view
- [ ] Unified trading interface

### Testing
- [ ] Unit tests per contract
- [ ] Integration tests cross-contract
- [ ] E2E graduation flow
- [ ] Security audit

---

*Documento generado por Claude Code - Astro Ecosystem Team*
