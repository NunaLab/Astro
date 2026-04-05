/**
 * Math Utilities
 *
 * Safe arithmetic operations for DeFi calculations.
 */

import { BPS_DENOMINATOR } from './formatting.js';

// ==================== Safe Arithmetic ====================

/**
 * Safe addition with overflow check.
 */
export function safeAdd(a: bigint, b: bigint): bigint {
  const result = a + b;
  if (result < a || result < b) {
    throw new Error('Arithmetic overflow in addition');
  }
  return result;
}

/**
 * Safe subtraction with underflow check.
 */
export function safeSub(a: bigint, b: bigint): bigint {
  if (b > a) {
    throw new Error('Arithmetic underflow in subtraction');
  }
  return a - b;
}

/**
 * Safe multiplication with overflow check.
 */
export function safeMul(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  const result = a * b;
  if (result / a !== b) {
    throw new Error('Arithmetic overflow in multiplication');
  }
  return result;
}

/**
 * Safe division with zero check.
 */
export function safeDiv(a: bigint, b: bigint): bigint {
  if (b === 0n) {
    throw new Error('Division by zero');
  }
  return a / b;
}

// ==================== AMM Math ====================

/**
 * Multiply then divide, rounding down.
 * (a * b) / c
 */
export function mulDivDown(a: bigint, b: bigint, c: bigint): bigint {
  if (c === 0n) {
    throw new Error('Division by zero');
  }
  return (a * b) / c;
}

/**
 * Multiply then divide, rounding up.
 * ceil((a * b) / c)
 */
export function mulDivUp(a: bigint, b: bigint, c: bigint): bigint {
  if (c === 0n) {
    throw new Error('Division by zero');
  }
  const result = (a * b) / c;
  const remainder = (a * b) % c;
  return remainder > 0n ? result + 1n : result;
}

/**
 * Calculate constant product K = reserve0 * reserve1.
 */
export function calculateK(reserve0: bigint, reserve1: bigint): bigint {
  return reserve0 * reserve1;
}

/**
 * Calculate output amount for a swap (constant product formula).
 * amountOut = (reserveOut * amountIn) / (reserveIn + amountIn)
 */
export function getAmountOut(
  amountIn: bigint,
  reserveIn: bigint,
  reserveOut: bigint,
  feeBps: number = 30
): bigint {
  if (amountIn <= 0n) {
    throw new Error('Invalid input amount');
  }
  if (reserveIn <= 0n || reserveOut <= 0n) {
    throw new Error('Insufficient liquidity');
  }

  const amountInWithFee = amountIn * (BPS_DENOMINATOR - BigInt(feeBps));
  const numerator = amountInWithFee * reserveOut;
  const denominator = reserveIn * BPS_DENOMINATOR + amountInWithFee;

  return numerator / denominator;
}

/**
 * Calculate input amount needed for a desired output.
 * amountIn = (reserveIn * amountOut) / (reserveOut - amountOut)
 */
export function getAmountIn(
  amountOut: bigint,
  reserveIn: bigint,
  reserveOut: bigint,
  feeBps: number = 30
): bigint {
  if (amountOut <= 0n) {
    throw new Error('Invalid output amount');
  }
  if (reserveIn <= 0n || reserveOut <= 0n) {
    throw new Error('Insufficient liquidity');
  }
  if (amountOut >= reserveOut) {
    throw new Error('Insufficient liquidity for output');
  }

  const numerator = reserveIn * amountOut * BPS_DENOMINATOR;
  const denominator = (reserveOut - amountOut) * (BPS_DENOMINATOR - BigInt(feeBps));

  return numerator / denominator + 1n;
}

/**
 * Calculate price impact in basis points.
 */
export function calculatePriceImpact(
  amountIn: bigint,
  amountOut: bigint,
  reserveIn: bigint,
  reserveOut: bigint
): number {
  if (reserveIn === 0n || reserveOut === 0n || amountIn === 0n) {
    return 0;
  }

  // Spot price = reserveOut / reserveIn
  // Execution price = amountOut / amountIn
  // Impact = 1 - (execution / spot)

  const spotPrice = Number(reserveOut) / Number(reserveIn);
  const executionPrice = Number(amountOut) / Number(amountIn);

  const impact = (1 - executionPrice / spotPrice) * 10000;
  return Math.round(impact);
}

/**
 * Calculate liquidity to mint for adding liquidity.
 */
export function calculateLiquidityMinted(
  amount0: bigint,
  amount1: bigint,
  reserve0: bigint,
  reserve1: bigint,
  totalSupply: bigint
): bigint {
  if (totalSupply === 0n) {
    // Initial liquidity
    const liquidity = sqrt(amount0 * amount1);
    // Subtract minimum liquidity (locked forever)
    const MINIMUM_LIQUIDITY = 1000n;
    return liquidity > MINIMUM_LIQUIDITY ? liquidity - MINIMUM_LIQUIDITY : 0n;
  }

  const liquidity0 = (amount0 * totalSupply) / reserve0;
  const liquidity1 = (amount1 * totalSupply) / reserve1;

  return liquidity0 < liquidity1 ? liquidity0 : liquidity1;
}

/**
 * Integer square root (Babylonian method).
 */
export function sqrt(value: bigint): bigint {
  if (value < 0n) {
    throw new Error('Square root of negative number');
  }
  if (value === 0n) return 0n;
  if (value < 4n) return 1n;

  let z = value;
  let x = value / 2n + 1n;

  while (x < z) {
    z = x;
    x = (value / x + x) / 2n;
  }

  return z;
}

// ==================== Percentage Calculations ====================

/**
 * Apply basis points to an amount.
 * result = amount * bps / 10000
 */
export function applyBps(amount: bigint, bps: number): bigint {
  return (amount * BigInt(bps)) / BPS_DENOMINATOR;
}

/**
 * Calculate minimum amount after slippage.
 * minAmount = amount * (10000 - slippageBps) / 10000
 */
export function calculateMinimumAmount(amount: bigint, slippageBps: number): bigint {
  const factor = BPS_DENOMINATOR - BigInt(slippageBps);
  return (amount * factor) / BPS_DENOMINATOR;
}

/**
 * Calculate maximum amount with slippage.
 * maxAmount = amount * (10000 + slippageBps) / 10000
 */
export function calculateMaximumAmount(amount: bigint, slippageBps: number): bigint {
  const factor = BPS_DENOMINATOR + BigInt(slippageBps);
  return (amount * factor) / BPS_DENOMINATOR;
}

/**
 * Convert percentage to basis points.
 * 0.5% -> 50 bps
 */
export function percentToBps(percent: number): number {
  return Math.round(percent * 100);
}

/**
 * Convert basis points to percentage.
 * 50 bps -> 0.5%
 */
export function bpsToPercent(bps: number): number {
  return bps / 100;
}
