/**
 * Common Types
 *
 * Shared enums, transactions, API responses, and utility types.
 */

// ==================== Transaction Types ====================

export enum TransactionType {
  TOKEN_CREATED = 'TOKEN_CREATED',
  TOKEN_BOUGHT = 'TOKEN_BOUGHT',
  TOKEN_SOLD = 'TOKEN_SOLD',
  LIQUIDITY_ADDED = 'LIQUIDITY_ADDED',
  LIQUIDITY_REMOVED = 'LIQUIDITY_REMOVED',
  SWAP = 'SWAP',
  STAKE = 'STAKE',
  UNSTAKE = 'UNSTAKE',
  CLAIM_REWARDS = 'CLAIM_REWARDS',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export interface Transaction {
  hash: string;
  type: TransactionType;
  from: string;
  to?: string;
  token?: string;
  amount?: string;
  timestamp: Date;
  status: TransactionStatus;
}

export interface TransactionResult<T = unknown> {
  status: TransactionStatus | 'pending' | 'submitted' | 'success' | 'failed';
  hash?: string;
  result?: T;
  error?: string;
  ledger?: number;
}

export interface SimulationResult<T = unknown> {
  result: T;
  minResourceFee: bigint;
  transactionData: string;
}

// ==================== Transaction Details ====================

export type TransactionDetails =
  | { type: 'swap'; tokenIn: string; tokenOut: string; amountIn: string; amountOut: string }
  | { type: 'add_liquidity'; tokenA: string; tokenB: string; amountA: string; amountB: string }
  | { type: 'remove_liquidity'; tokenA: string; tokenB: string; liquidity: string }
  | { type: 'stake'; poolAddress: string; amount: string }
  | { type: 'unstake'; poolAddress: string; amount: string }
  | { type: 'claim'; poolAddress: string; rewardAmount: string }
  | { type: 'bridge'; fromChain: string; toChain: string; tokenAddress: string; amount: string };

// ==================== API Response Types ====================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  hasMore: boolean;
}

export interface Pagination {
  offset: number;
  limit: number;
}

export interface ApiResponse<T> {
  data: T;
  error?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  details?: unknown;
}

// ==================== User Types ====================

export interface User {
  address: string;
  points?: number;
  level?: number;
  achievements?: Achievement[];
  referrals?: number;
  totalVolumeTraded?: string;
  totalLiquidityProvided?: string;
  tokensCreatedCount?: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  unlockedAt?: Date;
  progress?: number;
  maxProgress?: number;
}

// ==================== Leaderboard Types ====================

export enum LeaderboardType {
  CREATORS = 'CREATORS',
  TRADERS = 'TRADERS',
  LIQUIDITY_PROVIDERS = 'LIQUIDITY_PROVIDERS',
  VIRAL_TOKENS = 'VIRAL_TOKENS',
}

export interface LeaderboardEntry {
  rank: number;
  address: string;
  value: string;
  change24h?: number;
}

// ==================== Chart Types ====================

export interface ChartDataPoint {
  timestamp: number;
  value: number;
  volume?: number;
}

export interface PriceChartData {
  prices: ChartDataPoint[];
  volumes: ChartDataPoint[];
  timeframe: '1H' | '1D' | '1W' | '1M' | 'ALL';
}

// ==================== Subscription Types ====================

export type Subscriber<T> = (event: T) => void;

export interface Subscription {
  unsubscribe: () => void;
}

// ==================== Contract Call Types ====================

export interface ContractCall {
  contractId: string;
  method: string;
  args: unknown[];
}
