/**
 * Staking Types
 *
 * Types for LP token staking and reward distribution.
 */

import type { Token } from './token.js';

// ==================== Staking Pool ====================

export interface StakingPool {
  address: string;
  lpToken: Token;
  rewardToken: Token;
  totalStaked: string;
  rewardRate: string;
  apr: number;
  userStaked?: string;
  userRewards?: string;
  startTime: number;
  endTime: number;
}

// ==================== Stake Info ====================

export interface StakeInfo {
  amount: bigint;
  stakedAt: number;
  rewardDebt: bigint;
  multiplier: number;
}

export interface PoolInfo {
  lpToken: string;
  allocPoint: bigint;
  lastRewardTime: number;
  accRewardPerShare: bigint;
  totalStaked: bigint;
}

export interface StakingConfig {
  admin: string;
  rewardToken: string;
  rewardPerSecond: bigint;
  totalAllocPoint: bigint;
}

// ==================== User Position ====================

export interface UserStakingPosition {
  poolAddress: string;
  stakedAmount: string;
  pendingRewards: string;
  shareOfPool: number;
  stakedAt: Date;
}

// ==================== Portfolio Types ====================

export interface PortfolioPosition {
  type: 'token' | 'liquidity' | 'staking';
  token?: Token;
  pool?: {
    address: string;
    token0: Token;
    token1: Token;
    reserve0: string;
    reserve1: string;
    totalSupply: string;
  };
  stakingPool?: StakingPool;
  balance: string;
  value: number;
  change24h?: number;
}

export interface PortfolioStats {
  totalValue: number;
  change24h: number;
  change24hPercentage: number;
  positions: PortfolioPosition[];
}
