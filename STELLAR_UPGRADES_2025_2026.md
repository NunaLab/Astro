# Stellar/Soroban Upgrades 2025-2026: Análisis para Astro Ecosystem

> Análisis de las últimas actualizaciones de Stellar y cómo pueden mejorar astro-core, astro-launchpad y astro-swap.

## Estado Actual del Proyecto ✅ ACTUALIZADO

| Componente | SDK Version | Protocol Support | Status |
|------------|-------------|------------------|--------|
| astro-core | **25.2.0** | Protocol 25 | ✅ v1.5.0 |
| astro-launchpad | **25.2.0** | Protocol 25 | ✅ Updated |
| astro-swap | **25.2.0** | Protocol 25 | ✅ Updated |

**SDK Actual**: `soroban-sdk = "25.2.0"` ✅
**Última Estable**: `soroban-sdk = "25.2.0"` (6 marzo 2026)

---

## Resumen de Protocolos

### Protocol 22 (5 Diciembre 2024) ✅ Ya soportado
- **CAP-0058**: Constructors para smart contracts
- **CAP-0059**: BLS12-381 host functions

### Protocol 23 "Whisk" (3 Septiembre 2025) ✅ Ya soportado
- **CAP-0062**: State archival (persistent entries to archive)
- **CAP-0063**: Parallel transaction processing
- **CAP-0065**: WASM module caching permanente
- **CAP-0066**: Automatic state restoration
- **CAP-0067**: Unified events (Classic + Soroban)
- **CAP-0068**: Get executable from Soroban address
- **CAP-0069**: String/Bytes type conversion
- **CAP-0070**: Dynamic ledger timing

### Protocol 24 (22 Octubre 2025) ✅ Ya soportado
- Bugfix para state archival (CAP-0062)

### Protocol 25 "X-Ray" (22 Enero 2026) ⚠️ NUEVO
- **CAP-0074**: BN254 elliptic curve (ZK proofs)
- **CAP-0075**: Poseidon hash functions (ZK-friendly)

---

## Mejoras Recomendadas para Astro

### 1. Upgrade SDK a v25.x (ALTA PRIORIDAD)

**Beneficios**:
- Soporte para Protocol 25 (ZK proofs)
- "Spec shaking" para binarios WASM más pequeños
- Mejor validación compile-time
- Security fixes críticos

**Cambio en Cargo.toml**:
```toml
# De:
soroban-sdk = "23.2.1"

# A:
soroban-sdk = "25.2.0"
```

**Breaking Changes a considerar**:
- Revisar uso de `BytesN::is_empty`
- Actualizar uso de allocator si aplica
- Verificar trait method calls en `#[contractimpl]`

---

### 2. Implementar Constructors (CAP-0058) ⭐⭐⭐

**Problema actual**: Los contratos usan `initialize()` manual que puede ser front-runned.

**Mejora**: Usar `__constructor` nativo que se ejecuta atómicamente al deploy.

**Antes (sac-factory)**:
```rust
#[contractimpl]
impl SacFactory {
    pub fn initialize(env: Env, admin: Address, config: Config) {
        if has_admin(&env) {
            panic!("already initialized");
        }
        // ... initialization
    }
}
```

**Después con Constructor**:
```rust
#[contractimpl]
impl SacFactory {
    /// Atomic initialization - cannot be front-run
    pub fn __constructor(env: Env, admin: Address, config: Config) {
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Config, &config);
    }
}
```

**Impacto**:
- Elimina vulnerabilidad de front-running en initialization
- Reduce tamaño del contrato (no necesita checks de "ya inicializado")
- Menor costo de CPU y storage

**Contratos a actualizar**:
- [ ] `sac-factory/src/lib.rs`
- [ ] `amm-pair/src/lib.rs`
- [ ] `astro-swap/contracts/factory/src/lib.rs`
- [ ] `astro-swap/contracts/pair/src/lib.rs`
- [ ] `astro-swap/contracts/router/src/lib.rs`
- [ ] `astro-swap/contracts/staking/src/lib.rs`

---

### 3. Aprovechar Parallel Execution (CAP-0063) ⭐⭐⭐

**Beneficio**: Stellar ahora soporta hasta 5,000 TPS con ejecución paralela.

**Optimización para AstroSwap Router**:

```rust
// En router: Los swaps independientes pueden ejecutarse en paralelo
// si no comparten state (diferentes pairs)
pub fn multi_swap(
    env: Env,
    swaps: Vec<SwapParams>,
) -> Vec<i128> {
    // Cada swap en un pair diferente puede ejecutarse en paralelo
    // El network lo optimiza automáticamente si los footprints no se solapan
}
```

**Impacto para DEX**:
- Multi-hop swaps más eficientes
- Mejor throughput en high-volume trading
- Latencia reducida

---

### 4. Eliminar TTL Extension Manual (CAP-0066) ⭐⭐

**Problema actual**: Usamos `maybe_extend_instance_ttl()` manualmente.

**Mejora de Protocol 23**: Auto-restore de entries archivados.

```rust
// Antes: Necesitábamos restore manual
pub fn restore_if_needed(env: &Env, key: &DataKey) -> Result<(), Error> {
    // Manual restoration logic
}

// Después (Protocol 23+): Automático
// RestoreFootprintOp ya no es necesario
// InvokeHostFunctionOp auto-restaura entries en el footprint
```

**Impacto**:
- Simplifica código de TTL management
- Reduce complejidad del contrato
- Menor tamaño WASM

**Nota**: Mantener `maybe_extend_instance_ttl` para evitar archival frecuente, pero ya no necesitamos lógica de restore manual.

---

### 5. Zero-Knowledge Proofs (Protocol 25) ⭐⭐⭐⭐

**Nuevas capacidades con BN254 y Poseidon**:

#### 5.1 Private Trading (Confidential Swaps)
```rust
// Nuevo en Protocol 25: ZK Swap
pub fn zk_swap(
    env: Env,
    proof: Bytes,           // Groth16 proof
    public_inputs: Vec<i128>, // Amount out, deadline
    // Private: amount_in, path, user
) -> i128 {
    // Verificar proof on-chain
    let valid = env.crypto().bn254_pairing_check(&proof, &public_inputs);
    if !valid {
        return Err(Error::InvalidProof);
    }
    // Execute swap with verified parameters
}
```

#### 5.2 Private Bonding Curve Purchases
```rust
// En sac-factory: Compras anónimas con ZK
pub fn zk_buy_tokens(
    env: Env,
    token: Address,
    proof: Bytes,
    nullifier: Bytes, // Prevent double-spend
) -> i128 {
    // Verifica proof sin revelar cantidad ni comprador
}
```

#### 5.3 Compliance-Forward Privacy
```rust
// Poseidon hash para commitment schemes
pub fn create_commitment(env: &Env, amount: i128, blinding: Bytes) -> Bytes {
    // Poseidon es 10x más eficiente que SHA256 en ZK circuits
    env.crypto().poseidon_hash(&[amount.to_be_bytes(), blinding])
}
```

**Casos de uso para Astro**:
- **Private portfolio**: Users pueden tradear sin revelar holdings
- **MEV protection**: Swaps privados previenen front-running
- **Compliance pools**: Privacy con selective disclosure para reguladores
- **Anonymous launchpad**: Comprar tokens sin revelar identidad

---

### 6. WASM Binary Size Reduction ⭐⭐

**Nueva feature en SDK 25.2.0**: "Spec shaking"

```toml
# Cargo.toml
[profile.release]
# Existing optimizations
opt-level = "z"
lto = true
strip = "symbols"

# Nueva feature: spec shaking (experimental)
[package.metadata.soroban]
spec-shaking = true  # Elimina specs no usados del WASM
```

**Beneficio**: Contratos más pequeños = menos fees de deployment.

---

### 7. Mejoras de Seguridad del SDK ⭐⭐⭐

**Security fixes incluidos en v25.x**:

| Advisory | Descripción | Severidad |
|----------|-------------|-----------|
| GHSA-4chv-4c6w-w254 | Trait method resolution | Alta |
| GHSA-96xm-fv9w-pf3f | Range bound overflow | Alta |

**Acción**: Upgrade a 25.2.0 incluye estos fixes automáticamente.

---

### 8. Unified Events (CAP-0067) ⭐

**Mejora**: Eventos de Classic y Soroban ahora tienen formato unificado.

**Beneficio para Indexer**:
```typescript
// backend/indexer: Simplificar parsing de eventos
// Antes: Lógica separada para Classic vs Soroban
// Después: Formato unificado

interface StellarEvent {
  type: 'contract' | 'classic';
  // ... campos unificados
}
```

---

## Plan de Implementación

### Fase 1: SDK Upgrade (1-2 días)

1. **astro-core**:
   ```bash
   cd astro-core
   # Update Cargo.toml
   cargo update
   cargo test --workspace
   cargo build --release --target wasm32-unknown-unknown
   ```

2. **astro-swap**:
   ```bash
   cd astro-swap
   # Update workspace Cargo.toml
   make build && make test
   ```

3. **astro-launchpad**:
   ```bash
   cd astro-launchpad/contracts
   # Update workspace Cargo.toml
   cargo test --workspace
   ```

### Fase 2: Constructor Migration (2-3 días)

1. Identificar todos los `initialize()` functions
2. Migrar a `__constructor`
3. Actualizar scripts de deployment
4. Update tests

### Fase 3: ZK Integration (Investigación - 1-2 semanas)

1. Evaluar uso de BN254 para private trading
2. Crear POC de confidential swap
3. Integrar Poseidon para commitment schemes
4. Documentar tradeoffs (performance vs privacy)

---

## Comparación de Performance

| Métrica | Antes (Protocol 23) | Después (Protocol 25) |
|---------|--------------------|-----------------------|
| Max TPS | ~1,500 | 5,000 |
| Ledger close | 5 segundos | 2.5 segundos (objetivo) |
| State reads | Disk-based | In-memory (live state) |
| ZK support | ❌ | ✅ BN254 + Poseidon |
| Privacy | None | Configurable |

---

## Recursos

- [Stellar Protocol Upgrades](https://stellar.org/protocol-upgrades)
- [Soroban SDK Releases](https://github.com/stellar/rs-soroban-sdk/releases)
- [CAP-0058 Constructor Spec](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0058.md)
- [Protocol 25 X-Ray Guide](https://stellar.org/blog/developers/stellar-x-ray-protocol-25-upgrade-guide)
- [Zero-Knowledge Proofs on Stellar](https://stellar.org/learn/zero-knowledge-proof)
- [5000 TPS Roadmap](https://stellar.org/blog/developers/the-road-to-5000-tps-scaling-stellar-in-2025)
- [SDF 2025 Roadmap](https://stellar.org/foundation/roadmap)

---

## Conclusión

Las actualizaciones de Stellar 2025-2026 ofrecen mejoras significativas para el ecosistema Astro:

1. **Seguridad**: Constructors eliminan front-running
2. **Performance**: 5000 TPS con parallel execution
3. **Privacidad**: ZK proofs para trading confidencial
4. **Eficiencia**: Binarios más pequeños, fees reducidos

**Prioridad recomendada**:
1. ✅ **COMPLETADO**: Upgrade SDK a 25.2.0 (security fixes)
2. ✅ **COMPLETADO**: Migrar a constructors (CAP-58)
3. ✅ **COMPLETADO**: ZK primitives module creado
4. 🟡 **PENDIENTE**: Optimizar para parallel execution
5. 🟢 **FUTURO**: Implementar ZK swaps privados

---

*Documento generado: 6 Marzo 2026*
*Versión: 1.0*
