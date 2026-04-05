/**
 * Token Types
 *
 * Consolidated from:
 * - astro-launchpad/packages/shared-types
 * - astro-swap/sdk/src/types.ts
 * - astro-swap/frontend/src/types/index.ts
 */

// ==================== Core Token ====================

export interface Token {
  /** Contract address */
  address: string;
  /** Token symbol (e.g., "XLM", "ASTRO") */
  symbol: string;
  /** Token name */
  name: string;
  /** Decimal places */
  decimals: number;
  /** Token logo URI */
  logoURI?: string;
  /** User's balance (if applicable) */
  balance?: string;
  /** Current price in USD or base currency */
  price?: number;
  /** Token creator address */
  creator?: string;
  /** Total supply */
  totalSupply?: string;
  /** Token description */
  description?: string;
  /** IPFS or HTTP metadata URI */
  metadataUri?: string;
  /** Creation timestamp */
  createdAt?: Date;
}

// ==================== Token Metadata ====================

export interface TokenMetadata {
  name: string;
  symbol: string;
  decimals: number;
  description?: string;
  imageUri?: string;
}

export type TokenSource = 'whitelist' | 'stellar_expert' | 'horizon' | 'factory' | 'custom';

export interface TokenExtended extends Token {
  /** Classic asset issuer (for Stellar assets) */
  issuer?: string;
  /** Token issuer domain */
  domain?: string;
  /** Verified by whitelist */
  verified?: boolean;
  /** Popular/featured token */
  popular?: boolean;
  /** StellarExpert rating */
  rating?: number;
  /** Where the token was discovered */
  source?: TokenSource;
}

// ==================== Launchpad Token ====================

export interface LaunchpadToken extends Token {
  /** Bonding curve state */
  bondingCurve?: BondingCurve;
  /** Whether token has graduated to AMM */
  graduated: boolean;
  /** Total XLM raised during bonding phase */
  xlmRaised: string;
  /** Market cap in USD */
  marketCap?: string;
  /** 24h price change percentage */
  priceChange24h?: number;
  /** 24h trading volume */
  volume24h?: string;
  /** Number of holders */
  holders?: number;
}

export interface BondingCurve {
  circulatingSupply: string;
  totalSupply: string;
  basePrice: string;
  /** Constant product k = x * y */
  k: string;
  xlmReserve: string;
}

// ==================== Graduated Token ====================

export interface GraduatedToken {
  /** Token contract address */
  token: string;
  /** AMM pair address */
  pair: string;
  /** Initial liquidity added */
  initialLiquidity: bigint;
  /** Graduation timestamp */
  graduatedAt: number;
  /** Token creator */
  creator: string;
  /** LP tokens burned (locked forever) */
  lpTokensBurned: bigint;
}

export interface GraduationParams {
  token: string;
  tokenAmount: bigint;
  quoteAmount: bigint;
  metadata: TokenMetadata;
}
