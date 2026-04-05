/**
 * Event Types
 *
 * Contract events for indexing and real-time updates.
 */

// ==================== Token Events ====================

export interface TokenCreatedEvent {
  creator: string;
  tokenAddress: string;
  name: string;
  symbol: string;
  timestamp: Date;
}

export interface TokenTradeEvent {
  trader: string;
  tokenAddress: string;
  xlmAmount: string;
  tokenAmount: string;
  type: 'buy' | 'sell';
  timestamp: Date;
}

// ==================== Swap Events ====================

export interface SwapEvent {
  sender: string;
  poolAddress: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string | bigint;
  amountOut: string | bigint;
  timestamp: Date | number;
}

// ==================== Liquidity Events ====================

export interface LiquidityEvent {
  provider: string;
  poolAddress: string;
  amount0: string | bigint;
  amount1: string | bigint;
  liquidity: string | bigint;
  type: 'add' | 'remove';
  timestamp: Date | number;
}

// ==================== Graduation Events ====================

export interface GraduationEvent {
  token: string;
  pair: string;
  creator: string;
  initialLiquidity: bigint;
  timestamp: number;
}

export interface GraduationWithAstroEvent extends TokenCreatedEvent {
  /** Total XLM raised during bonding curve */
  xlmRaised: string;
  /** XLM allocated to main liquidity pool */
  xlmMainPool: string;
  /** XLM allocated to ASTRO liquidity */
  xlmAstroLiquidity: string;
  /** XLM used for buyback */
  xlmBuyback: string;
  /** ASTRO tokens burned */
  astroBurned: string;
  /** AMM pair address for the graduated token */
  ammPairAddress: string;
}

// ==================== ASTRO Events ====================

export interface AstroBuybackEvent {
  /** Graduated token that triggered the buyback */
  graduatedToken: string;
  /** XLM used for the buyback */
  xlmUsed: string;
  /** ASTRO tokens burned */
  astroBurned: string;
  /** Transaction timestamp */
  timestamp: Date;
}

// ==================== Staking Events ====================

export interface StakeEvent {
  user: string;
  poolAddress: string;
  amount: bigint;
  timestamp: number;
}

export interface UnstakeEvent {
  user: string;
  poolAddress: string;
  amount: bigint;
  timestamp: number;
}

export interface ClaimRewardEvent {
  user: string;
  poolAddress: string;
  rewardAmount: bigint;
  timestamp: number;
}
