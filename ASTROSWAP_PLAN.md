claude
# AstroSwap - Plan de Implementación

## Visión General

**AstroSwap** es un DEX (Decentralized Exchange) profesional construido en Stellar Soroban diseñado para:
1. Recibir liquidez de tokens graduados de **Astro-Shiba** (Fair Launch Launchpad)
2. Proporcionar trading profesional para cualquier token del ecosistema Stellar
3. Ser modular, escalable y preparado para producción mundial

---

## Análisis de Referencia

### De Soroswap (Lo Mejor)
- ✅ Arquitectura Factory → Pair → Router (probada, escalable)
- ✅ Modelo AMM Constant Product (x·y=k) - simple y eficiente
- ✅ Agregador de liquidez multi-protocolo
- ✅ SDK TypeScript completo
- ✅ Auditoría OtterSec + Runtime Verification
- ✅ Fee del 0.3% estándar de industria

### De Phoenix Protocol (Lo Mejor)
- ✅ Sistema de staking con rewards progresivos (hasta 30% en 60 días)
- ✅ Multi-hop swaps nativos
- ✅ Pools estables para stablecoins
- ✅ Sistema de traders nominados
- ✅ Vesting contracts integrados
- ✅ Auditoría Veradise

### De Stellar/Soroban (Capacidades Únicas)
- ✅ Sin reentrancia por diseño (seguridad máxima)
- ✅ Finality de 5 segundos
- ✅ 150 TPS con bajo costo
- ✅ SEP-41 token standard
- ✅ Stellar Asset Contract (SAC) para compatibilidad

---

## Arquitectura de AstroSwap

```
┌─────────────────────────────────────────────────────────────────────┐
│                         ASTROSWAP ECOSYSTEM                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │   FACTORY    │───▶│    PAIRS     │◀───│    ROUTER    │          │
│  │   Contract   │    │  (Pools LP)  │    │   Contract   │          │
│  └──────────────┘    └──────────────┘    └──────────────┘          │
│         │                   │                   │                   │
│         │                   ▼                   │                   │
│         │           ┌──────────────┐            │                   │
│         │           │   STAKING    │            │                   │
│         │           │   Contract   │            │                   │
│         │           └──────────────┘            │                   │
│         │                   │                   │                   │
│         ▼                   ▼                   ▼                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    AGGREGATOR CONTRACT                       │   │
│  │         (Multi-protocol routing: AstroSwap + Others)         │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                              │                                      │
│                              ▼                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                   ASTRO-SHIBA BRIDGE                         │   │
│  │      (Graduación automática de tokens del Launchpad)         │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Smart Contracts - Diseño Detallado

### 1. Factory Contract (`astroswap_factory`)

**Responsabilidades:**
- Crear pares únicos de tokens
- Registrar todos los pools existentes
- Gestionar configuración global de fees
- Proporcionar whitelist para tokens graduados de Astro-Shiba

```rust
// Funciones Principales
pub fn initialize(admin: Address, default_fee_bps: u32)
pub fn create_pair(token_a: Address, token_b: Address) -> Address
pub fn get_pair(token_a: Address, token_b: Address) -> Option<Address>
pub fn all_pairs() -> Vec<Address>
pub fn all_pairs_length() -> u32
pub fn set_fee_to(fee_recipient: Address)
pub fn set_protocol_fee_bps(fee_bps: u32)

// Integración Astro-Shiba
pub fn register_graduated_token(token: Address, metadata: TokenMetadata)
pub fn create_graduated_pair(token: Address, quote_token: Address) -> Address
```

**Storage:**
```rust
Instance Storage (pequeño, global):
- admin: Address
- fee_recipient: Address
- protocol_fee_bps: u32 (default: 30 = 0.3%)
- pair_wasm_hash: BytesN<32>
- initialized: bool

Persistent Storage (ilimitado):
- pairs: Map<(Address, Address) -> Address>
- all_pairs_list: Vec<Address>
- graduated_tokens: Map<Address -> GraduatedTokenInfo>
```

---

### 2. Pair Contract (`astroswap_pair`)

**Responsabilidades:**
- Implementar AMM Constant Product (x·y=k)
- Gestionar depósitos y retiros de liquidez
- Ejecutar swaps
- Mintear/Quemar LP tokens
- Emitir eventos para indexación

```rust
// Funciones Core
pub fn initialize(factory: Address, token_a: Address, token_b: Address)
pub fn deposit(user: Address, amount_a: i128, amount_b: i128, min_shares: i128) -> i128
pub fn withdraw(user: Address, shares: i128, min_a: i128, min_b: i128) -> (i128, i128)
pub fn swap(user: Address, token_in: Address, amount_in: i128, min_out: i128) -> i128

// Queries
pub fn get_reserves() -> (i128, i128)
pub fn token_0() -> Address
pub fn token_1() -> Address
pub fn total_supply() -> i128
pub fn balance_of(user: Address) -> i128

// LP Token Interface (SEP-41 compatible)
pub fn transfer(from: Address, to: Address, amount: i128)
pub fn approve(owner: Address, spender: Address, amount: i128)
pub fn allowance(owner: Address, spender: Address) -> i128

// Admin
pub fn sync() // Forzar sincronización de reservas
pub fn skim(to: Address) // Transferir excedentes
```

**Fórmulas Matemáticas:**
```
// Constant Product
k = reserve_a * reserve_b

// Swap Output (con 0.3% fee)
amount_in_with_fee = amount_in * 997 / 1000
amount_out = (reserve_out * amount_in_with_fee) / (reserve_in + amount_in_with_fee)

// LP Shares (primera deposición)
shares = sqrt(amount_a * amount_b)

// LP Shares (deposiciones posteriores)
shares = min(
    (amount_a * total_supply) / reserve_a,
    (amount_b * total_supply) / reserve_b
)

// Withdrawal
amount_a = (shares * reserve_a) / total_supply
amount_b = (shares * reserve_b) / total_supply
```

**Storage:**
```rust
Instance Storage:
- factory: Address
- token_0: Address
- token_1: Address
- reserve_0: i128
- reserve_1: i128
- total_supply: i128
- k_last: i128 (para calcular protocol fees)

Persistent Storage:
- balances: Map<Address -> i128> (LP token balances)
- allowances: Map<(Address, Address) -> i128>
```

---

### 3. Router Contract (`astroswap_router`)

**Responsabilidades:**
- Facilitar swaps con validación de slippage
- Soportar multi-hop swaps
- Agregar/remover liquidez con deadline
- Proporcionar funciones helper para cálculos

```rust
// Swap Functions
pub fn swap_exact_tokens_for_tokens(
    user: Address,
    amount_in: i128,
    amount_out_min: i128,
    path: Vec<Address>,  // [tokenA, tokenB, tokenC] para multi-hop
    deadline: u64
) -> Vec<i128>

pub fn swap_tokens_for_exact_tokens(
    user: Address,
    amount_out: i128,
    amount_in_max: i128,
    path: Vec<Address>,
    deadline: u64
) -> Vec<i128>

// Liquidity Functions
pub fn add_liquidity(
    user: Address,
    token_a: Address,
    token_b: Address,
    amount_a_desired: i128,
    amount_b_desired: i128,
    amount_a_min: i128,
    amount_b_min: i128,
    deadline: u64
) -> (i128, i128, i128) // (amount_a, amount_b, shares)

pub fn remove_liquidity(
    user: Address,
    token_a: Address,
    token_b: Address,
    shares: i128,
    amount_a_min: i128,
    amount_b_min: i128,
    deadline: u64
) -> (i128, i128)

// Helper/Quote Functions
pub fn get_amounts_out(amount_in: i128, path: Vec<Address>) -> Vec<i128>
pub fn get_amounts_in(amount_out: i128, path: Vec<Address>) -> Vec<i128>
pub fn quote(amount_a: i128, reserve_a: i128, reserve_b: i128) -> i128
```

---

### 4. Staking Contract (`astroswap_staking`)

**Responsabilidades:**
- Permitir staking de LP tokens para rewards
- Implementar rewards progresivos (al estilo Phoenix)
- Distribuir tokens de reward (ASTRO governance token)
- Gestionar múltiples pools de staking

```rust
// User Functions
pub fn stake(user: Address, pool_id: u32, amount: i128)
pub fn unstake(user: Address, pool_id: u32, amount: i128)
pub fn claim_rewards(user: Address, pool_id: u32) -> i128
pub fn compound(user: Address, pool_id: u32) // Restake rewards

// Admin Functions
pub fn create_pool(lp_token: Address, reward_token: Address, reward_per_second: i128)
pub fn update_pool_rewards(pool_id: u32, reward_per_second: i128)
pub fn fund_rewards(pool_id: u32, amount: i128)

// Queries
pub fn pending_rewards(user: Address, pool_id: u32) -> i128
pub fn pool_info(pool_id: u32) -> PoolInfo
pub fn user_info(user: Address, pool_id: u32) -> UserInfo
```

**Sistema de Rewards Progresivos:**
```
// Reward multiplier basado en tiempo de staking
Day 1-7:   1.0x (base)
Day 8-14:  1.1x
Day 15-30: 1.2x
Day 31-60: 1.25x
Day 60+:   1.3x (máximo)

// Cálculo de rewards
base_reward = (user_stake / total_staked) * reward_per_second * seconds_elapsed
final_reward = base_reward * multiplier
```

---

### 5. Aggregator Contract (`astroswap_aggregator`)

**Responsabilidades:**
- Encontrar mejor ruta de swap entre múltiples DEX
- Optimizar para mejor precio y menor slippage
- Soportar: AstroSwap, Soroswap, Phoenix, Aqua

```rust
// Core Functions
pub fn find_best_route(
    token_in: Address,
    token_out: Address,
    amount_in: i128
) -> Route

pub fn execute_aggregated_swap(
    user: Address,
    token_in: Address,
    token_out: Address,
    amount_in: i128,
    min_out: i128,
    route: Route
) -> i128

// Protocol Adapters
pub fn register_protocol(protocol_id: u32, adapter: Address)
pub fn get_quote_from_protocol(protocol_id: u32, token_in: Address, token_out: Address, amount: i128) -> i128

// Structs
struct Route {
    steps: Vec<RouteStep>,
    expected_output: i128,
    protocols_used: Vec<u32>
}

struct RouteStep {
    protocol_id: u32,
    pool_address: Address,
    token_in: Address,
    token_out: Address,
    amount_in: i128,
    expected_out: i128
}
```

---

### 6. Astro-Shiba Bridge (`astroswap_bridge`)

**Responsabilidades:**
- Recibir tokens graduados del launchpad
- Crear automáticamente pool de liquidez inicial
- Configurar staking pool para el nuevo token
- Emitir eventos de graduación

```rust
// Integration Functions
pub fn graduate_token(
    launchpad_admin: Address,
    token: Address,
    initial_liquidity_token: i128,
    initial_liquidity_xlm: i128,
    metadata: TokenMetadata
) -> Address // Returns pair address

pub fn set_launchpad_address(admin: Address, launchpad: Address)

// Automatic Pool Creation
fn create_initial_pool(
    token: Address,
    xlm_amount: i128,
    token_amount: i128
) -> Address

// Staking Setup
fn create_staking_pool(
    pair_address: Address,
    initial_rewards: i128,
    reward_duration: u64
)

// Events
event TokenGraduated {
    token: Address,
    pair: Address,
    initial_price: i128,
    timestamp: u64
}
```

---

## Estructura del Proyecto

```
astroswap/
├── contracts/
│   ├── factory/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── contract.rs
│   │   │   ├── storage.rs
│   │   │   ├── error.rs
│   │   │   └── events.rs
│   │   └── Cargo.toml
│   │
│   ├── pair/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── contract.rs
│   │   │   ├── storage.rs
│   │   │   ├── math.rs        # Fórmulas AMM
│   │   │   ├── token.rs       # LP Token interface
│   │   │   └── error.rs
│   │   └── Cargo.toml
│   │
│   ├── router/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── contract.rs
│   │   │   ├── path.rs        # Multi-hop logic
│   │   │   └── error.rs
│   │   └── Cargo.toml
│   │
│   ├── staking/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── contract.rs
│   │   │   ├── rewards.rs     # Progressive rewards
│   │   │   ├── storage.rs
│   │   │   └── error.rs
│   │   └── Cargo.toml
│   │
│   ├── aggregator/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── contract.rs
│   │   │   ├── adapters/
│   │   │   │   ├── mod.rs
│   │   │   │   ├── soroswap.rs
│   │   │   │   ├── phoenix.rs
│   │   │   │   └── aqua.rs
│   │   │   ├── router.rs      # Best path finder
│   │   │   └── error.rs
│   │   └── Cargo.toml
│   │
│   ├── bridge/
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── contract.rs
│   │   │   ├── graduation.rs
│   │   │   └── error.rs
│   │   └── Cargo.toml
│   │
│   └── shared/
│       ├── src/
│       │   ├── lib.rs
│       │   ├── types.rs       # Shared types
│       │   ├── math.rs        # Safe math utils
│       │   └── events.rs      # Event definitions
│       └── Cargo.toml
│
├── packages/
│   ├── math/                  # Precision math library
│   └── curve/                 # Reward curve library
│
├── sdk/
│   ├── src/
│   │   ├── index.ts
│   │   ├── factory.ts
│   │   ├── pair.ts
│   │   ├── router.ts
│   │   ├── staking.ts
│   │   ├── aggregator.ts
│   │   └── types.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Swap/
│   │   │   ├── Pool/
│   │   │   ├── Staking/
│   │   │   └── common/
│   │   ├── hooks/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── next.config.js
│
├── scripts/
│   ├── deploy.ts
│   ├── initialize.ts
│   ├── create_pair.ts
│   └── setup_staking.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docs/
│   ├── architecture.md
│   ├── api-reference.md
│   ├── integration-guide.md
│   └── security.md
│
├── Cargo.toml              # Workspace
├── Makefile
├── README.md
└── .github/
    └── workflows/
        ├── test.yml
        ├── lint.yml
        └── deploy.yml
```

---

## Diferenciadores de AstroSwap

### 1. Integración Nativa con Astro-Shiba
- Graduación automática de tokens del launchpad
- Pool inicial creado automáticamente
- Staking rewards desde día 1

### 2. Agregador Multi-Protocolo
- Mejor precio buscando en todos los DEX
- Routing inteligente para óptima ejecución
- Transparencia en fees de cada ruta

### 3. Staking Progresivo
- Rewards que aumentan con el tiempo de staking
- Incentiva holding a largo plazo
- Compound automático opcional

### 4. UI/UX Profesional
- Dashboard de analytics integrado
- Portfolio tracker
- Notificaciones de precios
- Soporte móvil first-class

### 5. Seguridad de Nivel Enterprise
- Auditorías múltiples planificadas
- Bug bounty program
- Pausable emergency functions
- Timelock en cambios administrativos

---

## Fees Structure

| Operación | Fee | Distribución |
|-----------|-----|--------------|
| Swap | 0.30% | 0.25% LPs + 0.05% Protocol |
| Add Liquidity | 0% | - |
| Remove Liquidity | 0% | - |
| Stake LP | 0% | - |
| Unstake LP | 0% | - |
| Claim Rewards | 0% | - |

**Protocol Fee Usage:**
- 40% Treasury (desarrollo, operaciones)
- 30% Buyback & Burn ASTRO token
- 20% Staking rewards adicionales
- 10% Insurance fund

---

## Roadmap de Desarrollo

### Fase 1: Core Contracts (Semanas 1-4)
- [ ] Factory Contract
- [ ] Pair Contract (AMM)
- [ ] Router Contract
- [ ] Tests unitarios completos
- [ ] Deploy a Testnet

### Fase 2: Staking & Bridge (Semanas 5-7)
- [ ] Staking Contract
- [ ] Progressive Rewards System
- [ ] Astro-Shiba Bridge
- [ ] Integration tests

### Fase 3: Aggregator (Semanas 8-10)
- [ ] Adapters para Soroswap, Phoenix, Aqua
- [ ] Routing algorithm
- [ ] Quote comparison system
- [ ] End-to-end tests

### Fase 4: SDK & Frontend (Semanas 11-14)
- [ ] TypeScript SDK
- [ ] Frontend React/Next.js
- [ ] Wallet integrations (Freighter)
- [ ] Analytics dashboard

### Fase 5: Seguridad & Launch (Semanas 15-18)
- [ ] Auditoría profesional
- [ ] Bug bounty program
- [ ] Mainnet deployment
- [ ] Marketing y lanzamiento

---

## Stack Tecnológico

### Smart Contracts
- **Lenguaje:** Rust
- **Framework:** Soroban SDK 23.0+
- **Testing:** cargo test + soroban CLI

### SDK
- **Lenguaje:** TypeScript
- **Runtime:** Node.js 18+
- **Bundler:** Rollup/esbuild

### Frontend
- **Framework:** Next.js 14
- **State:** Redux Toolkit + RTK Query
- **UI:** Tailwind CSS + shadcn/ui
- **Charts:** Recharts
- **Wallet:** @stellar/freighter-api

### Infraestructura
- **CI/CD:** GitHub Actions
- **Hosting:** Vercel
- **RPC:** Stellar Mainnet/Testnet
- **Indexing:** Mercury/Zephyr

---

## Consideraciones de Seguridad

### Por Diseño de Soroban
- ✅ No reentrancy (imposible por arquitectura)
- ✅ Tipo seguro (Rust)
- ✅ Authorization granular (require_auth)

### Implementadas en AstroSwap
- ✅ Slippage protection en todos los swaps
- ✅ Deadline en todas las transacciones
- ✅ Validación exhaustiva de inputs
- ✅ Safe math (checked operations)
- ✅ Emergency pause mechanism
- ✅ Admin timelock (48h para cambios críticos)

### Auditorías Planificadas
1. Pre-launch: OtterSec o Veridise
2. Post-launch: Auditoría continua con bug bounty

---

## Métricas de Éxito

| Métrica | Target Q1 | Target Q2 | Target Q4 |
|---------|-----------|-----------|-----------|
| TVL | $100K | $500K | $2M |
| Daily Volume | $10K | $50K | $200K |
| Unique Users | 500 | 2,000 | 10,000 |
| Pairs Listed | 10 | 50 | 200 |
| Tokens Graduated | 5 | 20 | 100 |

---

## Próximos Pasos Inmediatos

1. **Inicializar proyecto Rust workspace** con estructura de contratos
2. **Implementar Factory Contract** como base
3. **Implementar Pair Contract** con AMM completo
4. **Tests unitarios** para Factory + Pair
5. **Deploy a Testnet** para pruebas de integración

---

*AstroSwap - El DEX profesional del ecosistema Astro en Stellar*
