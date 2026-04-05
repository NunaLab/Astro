/**
 * Formatting Utilities
 *
 * Number and amount formatting for display.
 */

// ==================== Constants ====================

export const STROOPS_PER_XLM = 10_000_000n;
export const STELLAR_DECIMALS = 7;
export const BPS_DENOMINATOR = 10_000n;

// ==================== Amount Formatting ====================

/**
 * Format a token amount for display with proper decimal places.
 */
export function formatTokenAmount(
  amount: string | number | bigint,
  decimals: number = STELLAR_DECIMALS,
  maxDecimals: number = 4
): string {
  const value = typeof amount === 'bigint' ? amount : BigInt(amount.toString());
  const divisor = BigInt(10 ** decimals);
  const integerPart = value / divisor;
  const fractionalPart = value % divisor;

  if (fractionalPart === 0n) {
    return integerPart.toString();
  }

  const fractionalStr = fractionalPart.toString().padStart(decimals, '0');
  const trimmed = fractionalStr.slice(0, maxDecimals).replace(/0+$/, '');

  if (trimmed === '') {
    return integerPart.toString();
  }

  return `${integerPart}.${trimmed}`;
}

/**
 * Format XLM amount from stroops for display.
 */
export function formatXlmDisplay(
  stroops: string | number | bigint,
  options: { maxDecimals?: number; showSymbol?: boolean } = {}
): string {
  const { maxDecimals = 4, showSymbol = false } = options;
  const formatted = formatTokenAmount(stroops, STELLAR_DECIMALS, maxDecimals);
  return showSymbol ? `${formatted} XLM` : formatted;
}

/**
 * Format a number with compact notation (1K, 1M, 1B).
 */
export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)}B`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toFixed(2);
}

/**
 * Format a number with thousand separators.
 */
export function formatWithCommas(num: number | string): string {
  const parts = num.toString().split('.');
  const integerPart = parts[0] ?? '';
  parts[0] = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

/**
 * Format percentage with specified decimal places.
 */
export function formatPercent(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format basis points as percentage.
 */
export function formatBps(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

// ==================== Conversions ====================

/**
 * Convert stroops (smallest unit) to XLM.
 */
export function stroopsToXlm(stroops: string | number | bigint): string {
  const value = typeof stroops === 'bigint' ? stroops : BigInt(stroops.toString());
  return formatTokenAmount(value, STELLAR_DECIMALS, STELLAR_DECIMALS);
}

/**
 * Convert XLM to stroops (smallest unit).
 */
export function xlmToStroops(xlm: string | number): string {
  const value = typeof xlm === 'string' ? parseFloat(xlm) : xlm;
  const stroops = BigInt(Math.round(value * Number(STROOPS_PER_XLM)));
  return stroops.toString();
}

/**
 * Convert a human-readable amount to contract amount (bigint).
 */
export function toContractAmount(
  amount: number | string,
  decimals: number = STELLAR_DECIMALS
): bigint {
  const value = typeof amount === 'string' ? parseFloat(amount) : amount;
  return BigInt(Math.round(value * 10 ** decimals));
}

/**
 * Convert a contract amount (bigint) to human-readable.
 */
export function fromContractAmount(
  amount: bigint,
  decimals: number = STELLAR_DECIMALS
): string {
  return formatTokenAmount(amount, decimals, decimals);
}

// ==================== Time Formatting ====================

/**
 * Get relative time string (e.g., "5 minutes ago").
 */
export function getTimeAgo(timestamp: number | Date): string {
  const now = Date.now();
  const time = typeof timestamp === 'number' ? timestamp : timestamp.getTime();
  const diff = now - time;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'just now';
}

/**
 * Get deadline timestamp (current time + seconds).
 */
export function getDeadline(secondsFromNow: number = 1200): number {
  return Math.floor(Date.now() / 1000) + secondsFromNow;
}

/**
 * Check if a deadline has expired.
 */
export function isDeadlineExpired(deadline: number): boolean {
  return Math.floor(Date.now() / 1000) > deadline;
}

// ==================== Address Formatting ====================

/**
 * Truncate an address for display (e.g., "GABCD...WXYZ").
 */
export function truncateAddress(address: string, chars: number = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}
