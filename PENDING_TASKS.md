# Tareas Pendientes - Próxima Sesión

> Documento generado: 2025-12-15

## Completadas Esta Sesión

- [x] Fix 26 TypeScript errors in test files
- [x] Add GraphQL rate limiting and query validation
- [x] Add ErrorBoundary with Sentry integration

## Pendientes para Próxima Sesión

### 1. Replace `panic!` with Proper Errors in Rust Contracts

**Ubicación:** `astro-launchpad/contracts/`

**Descripción:** Reemplazar todas las llamadas `panic!` con errores estructurados usando `ContractError` para mejor manejo de errores y debugging.

**Archivos afectados:**
- `contracts/sac-factory/src/lib.rs`
- `contracts/amm-pair/src/lib.rs`
- Cualquier otro contrato con `panic!`

**Patrón a seguir:**
```rust
// En lugar de:
panic!("Invalid amount");

// Usar:
return Err(ContractError::InvalidAmount);
```

---

### 2. Add Critical Path Tests (Trading, Graduation)

**Ubicación:** `astro-launchpad/`

**Descripción:** Agregar tests de integración para los flujos críticos del sistema.

**Tests requeridos:**
- [ ] Test de flujo completo de trading (buy/sell)
- [ ] Test de graduación a $69k market cap
- [ ] Test de transferencia de liquidez a DEX
- [ ] Test de quema de LP tokens en locker

**Archivos a crear/modificar:**
- `apps/web/__tests__/integration/trading-flow.test.tsx`
- `apps/web/__tests__/integration/graduation-flow.test.tsx`
- `contracts/sac-factory/src/test_graduation.rs`

---

### 3. Verify Input Validation on Forms

**Ubicación:** `astro-launchpad/apps/web/`

**Descripción:** Verificar que todos los formularios tengan validación adecuada.

**Formularios a revisar:**
- [ ] Token creation form
- [ ] Trade form (buy/sell amounts)
- [ ] Wallet connection flow
- [ ] Settings/profile forms

**Validaciones requeridas:**
- Campos requeridos
- Formatos válidos (direcciones Stellar, números)
- Límites min/max
- Sanitización de inputs (XSS prevention)

---

### 4. Verify Component Test Coverage

**Ubicación:** `astro-launchpad/apps/web/`

**Descripción:** Asegurar cobertura de tests adecuada para componentes críticos.

**Meta:** >80% coverage en componentes críticos

**Componentes prioritarios:**
- [ ] `TokenCard` - Trading interface
- [ ] `BondingCurveChart` - Price visualization
- [ ] `TradePanel` - Buy/sell functionality
- [ ] `WalletConnect` - Connection handling
- [ ] `GraduationProgress` - Market cap tracking

**Comando para verificar coverage:**
```bash
cd astro-launchpad && pnpm test:coverage
```

---

## Notas Adicionales

- Todos los cambios deben pasar los tests existentes
- Seguir el patrón de errores de `astro-core-shared`
- Documentar cualquier nuevo error en `ContractError` enum

## Prioridad Sugerida

1. **Alta:** Replace `panic!` (seguridad)
2. **Alta:** Critical path tests (confiabilidad)
3. **Media:** Input validation (UX/seguridad)
4. **Media:** Component test coverage (mantenibilidad)
