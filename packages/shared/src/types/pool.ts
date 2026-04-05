/**
 * Pool Types
 *
 * AMM liquidity pool types for both launchpad and DEX.
 */

import type { Token } from './token.js';

// ==================== Core Pool ====================

export interface Pool {
  /** Pool contract address */
  address: string;
  /** First token in the pair */
  token0: Token;
  /** Second token in the pair */
  token1: Token;
  /** Reserve of token0 */
  reserve0: string;
  /** Reserve of token1 */
  reserve1: string;
  /** Total LP token supply */
  totalSupply: string;
  /** LP token contract address */
  lpTokenAddress?: string;
  /** Fee in basis points (e.g., 30 = 0.3%) */
  fee?: number;
  /** Pool creation timestamp */
  createdAt?: Date;
}

// ==================== Pool with Stats ====================

export interface PoolWithStats extends Pool {
  /** Total value locked in USD */
  tvl?: string | number;
  /** 24h trading volume */
  volume24h?: string | number;
  /** 7d trading volume */
  volume7d?: string;
  /** Annual percentage rate */
  apr?: number;
  /** User's LP token balance */
  userLiquidity?: string;
}

// ==================== Contract Level Types ====================

export interface PairInfo {
  token0: string;
  token1: string;
  reserve0: bigint;
  reserve1: bigint;
  totalSupply: bigint;
  feeBps: number;
}

export interface PairReserves {
  reserve0: bigint;
  reserve1: bigint;
  blockTimestampLast: number;
}

// ==================== Liquidity Position ====================

export interface LiquidityPosition {
  /** Pool reference */
  pool: Pool;
  /** LP tokens held */
  liquidity: string;
  /** Share of pool (0-100) */
  share: number;
  /** Equivalent amount of token0 */
  amount0: string;
  /** Equivalent amount of token1 */
  amount1: string;
}

export interface LiquidityQuote {
  amount0: bigint;
  amount1: bigint;
  liquidity: bigint;
  shareOfPool: number;
}

// ==================== Router Parameters ====================

export interface AddLiquidityParams {
  tokenA: string;
  tokenB: string;
  amountADesired: bigint;
  amountBDesired: bigint;
  amountAMin: bigint;
  amountBMin: bigint;
  to: string;
  deadline: number;
}

export interface AddLiquidityResult {
  amountA: bigint;
  amountB: bigint;
  liquidity: bigint;
}

export interface RemoveLiquidityParams {
  tokenA: string;
  tokenB: string;
  liquidity: bigint;
  amountAMin: bigint;
  amountBMin: bigint;
  to: string;
  deadline: number;
}

export interface RemoveLiquidityResult {
  amountA: bigint;
  amountB: bigint;
}

// ==================== Factory Types ====================

export interface FactoryConfig {
  admin: string;
  pairWasmHash: string;
  protocolFeeBps: number;
  feeRecipient?: string;
}

export interface CreatePairParams {
  tokenA: string;
  tokenB: string;
}

export interface CreatePairResult {
  pairAddress: string;
  token0: string;
  token1: string;
}
