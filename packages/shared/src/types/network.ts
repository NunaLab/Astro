/**
 * Network Configuration Types
 *
 * Stellar network and contract address configurations.
 */

// ==================== Network Types ====================

export type NetworkType = 'testnet' | 'mainnet' | 'futurenet' | 'standalone';

export interface NetworkConfig {
  network: NetworkType;
  rpcUrl: string;
  networkPassphrase: string;
  friendbotUrl?: string;
  horizonUrl?: string;
}

// ==================== Network Presets ====================

export const NETWORKS: Record<NetworkType, NetworkConfig> = {
  testnet: {
    network: 'testnet',
    rpcUrl: 'https://soroban-testnet.stellar.org',
    networkPassphrase: 'Test SDF Network ; September 2015',
    friendbotUrl: 'https://friendbot.stellar.org',
    horizonUrl: 'https://horizon-testnet.stellar.org',
  },
  mainnet: {
    network: 'mainnet',
    rpcUrl: 'https://soroban-rpc.stellar.org',
    networkPassphrase: 'Public Global Stellar Network ; September 2015',
    horizonUrl: 'https://horizon.stellar.org',
  },
  futurenet: {
    network: 'futurenet',
    rpcUrl: 'https://rpc-futurenet.stellar.org',
    networkPassphrase: 'Test SDF Future Network ; October 2022',
    friendbotUrl: 'https://friendbot-futurenet.stellar.org',
    horizonUrl: 'https://horizon-futurenet.stellar.org',
  },
  standalone: {
    network: 'standalone',
    rpcUrl: 'http://localhost:8000/soroban/rpc',
    networkPassphrase: 'Standalone Network ; February 2017',
    friendbotUrl: 'http://localhost:8000/friendbot',
    horizonUrl: 'http://localhost:8000',
  },
};

// ==================== Contract Addresses ====================

export interface ContractAddresses {
  /** Factory contract */
  factory: string;
  /** Router contract */
  router: string;
  /** Staking contract (optional) */
  staking?: string;
  /** Aggregator contract (optional) */
  aggregator?: string;
  /** Bridge contract (optional) */
  bridge?: string;
  /** Oracle contract (optional) */
  oracle?: string;
  /** Treasury contract (optional) */
  treasury?: string;
  /** Fee distributor contract (optional) */
  feeDistributor?: string;
}

export interface LaunchpadContractAddresses {
  /** SAC Factory contract */
  sacFactory: string;
  /** AMM Pair template */
  ammPair?: string;
  /** Fee Distributor */
  feeDistributor?: string;
  /** Treasury Vault */
  treasuryVault?: string;
  /** Staking Pool */
  stakingPool?: string;
  /** Liquidity Locker */
  liquidityLocker?: string;
}

// ==================== ASTRO Protocol Config ====================

export interface AstroConfig {
  /** ASTRO token contract address */
  tokenAddress: string;
  /** ASTRO/XLM AMM address for swaps */
  ammAddress: string;
  /** Basis points for ASTRO liquidity pool (default: 1000 = 10%) */
  liquidityBps: number;
  /** Basis points for buyback & burn (default: 500 = 5%) */
  buybackBps: number;
  /** Whether ASTRO integration is enabled */
  enabled: boolean;
}

export interface AstroAllocation {
  /** XLM allocated to main token/XLM pool (85% default) */
  xlmForMainPool: string;
  /** XLM allocated to ASTRO liquidity (10% default) */
  xlmForAstroLiquidity: string;
  /** XLM used for buyback & burn (5% default) */
  xlmForBuyback: string;
  /** Amount of ASTRO burned (if buyback executed) */
  astroBurned?: string;
}
