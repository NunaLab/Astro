# Astro Ecosystem - Centralized Version Management

> **Single Source of Truth** for all dependency versions across the Astro ecosystem.

## Current Versions

| Dependency | Version | Protocol | Updated |
|------------|---------|----------|---------|
| `soroban-sdk` | **25.2.0** | Protocol 25 | 2026-03-06 |
| `soroban-token-sdk` | **25.2.0** | Protocol 25 | 2026-03-06 |
| `astro-core-shared` | **v1.5.0** | - | 2026-03-06 |
| `stellar-xdr` | 25.0.0 | - | auto |

## Repository Versions

| Repository | Version | Status |
|------------|---------|--------|
| `astro-core` | v1.5.0 | Released |
| `astro-swap` | v0.1.0 | Development |
| `astro-launchpad` | v1.0.0 | Development |

## Cargo.toml Patterns

### For Workspaces (astro-swap, astro-launchpad)

```toml
[workspace.dependencies]
soroban-sdk = "25.2.0"
soroban-token-sdk = "25.2.0"
astro-core-shared = { git = "https://github.com/nunalabs/astro-core", tag = "v1.5.0" }
```

### For Workspace Members

```toml
[dependencies]
soroban-sdk.workspace = true
astro-core-shared.workspace = true

[dev-dependencies]
soroban-sdk = { workspace = true, features = ["testutils"] }
```

### For Standalone Contracts (excluded from workspace)

```toml
[dependencies]
soroban-sdk = "25.2.0"
astro-core-shared = { git = "https://github.com/nunalabs/astro-core", tag = "v1.5.0" }

[dev-dependencies]
soroban-sdk = { version = "25.2.0", features = ["testutils"] }
```

## Upgrade Checklist

When upgrading SDK versions:

1. **Update astro-core first**
   ```bash
   cd astro-core
   # Update Cargo.toml workspace.dependencies
   cargo test --workspace
   git commit && git push
   git tag vX.Y.Z && git push origin vX.Y.Z
   ```

2. **Update consumer repos**
   ```bash
   # Update workspace Cargo.toml
   # Update standalone contracts if any
   cargo check --workspace
   cargo test --workspace
   ```

3. **Update this file** with new versions

## Protocol Compatibility

| SDK Version | Protocol | Key Features |
|-------------|----------|--------------|
| 25.x | Protocol 25 (X-Ray) | BN254, Poseidon, ZK proofs |
| 23.x | Protocol 23 (Whisk) | Parallel execution (5000 TPS), state archival |
| 22.x | Protocol 22 | Constructors (CAP-58), BLS12-381 |

## Breaking Changes Log

### v25.2.0 (Protocol 25)
- `env.events().publish()` deprecated -> Use `#[contractevent]`
- Protocol version must be 25 in tests
- New ZK primitives available (BN254, Poseidon)

### v1.5.0 (astro-core)
- Added ZK primitives module (`astro_core_shared::zk`)
- Groth16 proof verification scaffold
- Poseidon hash function scaffold
- Commitment and nullifier utilities

### v1.4.0 (astro-core)
- Events migrated to `#[contractevent]` macro
- Added event structs (InitializedEvent, DepositEvent, etc.)
- EventBuilder retained for custom events

## Dependency Graph

```
astro-core v1.5.0
+-- soroban-sdk 25.2.0
+-- exports: astro-core-shared
    +-- math (safe arithmetic, AMM formulas)
    +-- types (SharedError, configs, etc.)
    +-- events (#[contractevent] structs)
    +-- zk (ZK primitives - NEW)

astro-swap
+-- soroban-sdk 25.2.0 (workspace)
+-- soroban-token-sdk 25.2.0 (workspace)
+-- astro-core-shared v1.5.0 (workspace)
    +-- contracts/factory (CAP-58 constructor)
    +-- contracts/pair (CAP-58 constructor)
    +-- contracts/router (CAP-58 constructor)
    +-- contracts/staking (CAP-58 constructor)
    +-- contracts/oracle (CAP-58 constructor)

astro-launchpad
+-- soroban-sdk 25.2.0 (workspace)
+-- astro-core-shared v1.5.0 (workspace)
    +-- contracts/sac-factory (CAP-58 constructor)
    +-- contracts/amm-pair (CAP-58 constructor)
    +-- contracts/launchpad-token (CAP-58 constructor)
    +-- contracts/staking-pool (CAP-58 constructor)
    +-- contracts/treasury-vault (CAP-58 constructor)
    +-- contracts/fee-distributor (CAP-58 constructor)
    +-- contracts/liquidity-locker (CAP-58 constructor)
```

---

*Last updated: 2026-03-06*
