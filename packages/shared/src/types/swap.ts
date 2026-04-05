/**
 * Swap Types
 *
 * Types for token swaps and routing.
 */

import type { Token } from './token.js';

// ==================== Swap Quote ====================

/**
 * Basic swap quote (launchpad style - string amounts)
 */
export interface SwapQuote {
  amountIn: string;
  amountOut: string;
  priceImpact: number;
  fee: string;
  route: string[];
}

/**
 * SDK swap quote (bigint amounts for precision)
 */
export interface SwapQuoteBigInt {
  amountIn: bigint;
  amountOut: bigint;
  path: string[];
  priceImpactBps: number;
  fee: bigint;
}

// ==================== Swap Route ====================

export interface SwapRoute {
  /** Path of tokens */
  path: Token[];
  /** Input amount */
  amountIn: string;
  /** Expected output amount */
  amountOut: string;
  /** Price impact percentage */
  priceImpact: number;
  /** Minimum received after slippage */
  minimumReceived: string;
}

// ==================== Swap Settings ====================

export interface SwapSettings {
  /** Slippage tolerance percentage (e.g., 0.5 = 0.5%) */
  slippageTolerance: number;
  /** Transaction deadline in minutes */
  deadline: number;
  /** Allow multi-hop swaps */
  multihops: boolean;
}

// ==================== Router Parameters ====================

export interface SwapExactTokensParams {
  amountIn: bigint;
  amountOutMin: bigint;
  path: string[];
  to: string;
  deadline: number;
}

export interface SwapTokensForExactParams {
  amountOut: bigint;
  amountInMax: bigint;
  path: string[];
  to: string;
  deadline: number;
}

// ==================== Aggregator Types ====================

export enum Protocol {
  AstroSwap = 0,
  Soroswap = 1,
  Phoenix = 2,
  Aqua = 3,
}

export interface ProtocolAdapter {
  protocolId: Protocol;
  factoryAddress: string;
  isActive: boolean;
  defaultFeeBps: number;
}

export interface AggregatorConfig {
  maxHops: number;
  maxSplits: number;
  aggregatorFeeBps: number;
}

export interface RouteStep {
  protocol: Protocol;
  pool: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: bigint;
  amountOut: bigint;
}

export interface BestRoute {
  steps: RouteStep[];
  totalAmountIn: bigint;
  totalAmountOut: bigint;
  protocols: Protocol[];
}

export interface AggregatorSwapParams {
  tokenIn: string;
  tokenOut: string;
  amountIn: bigint;
  minAmountOut: bigint;
  deadline: number;
}
