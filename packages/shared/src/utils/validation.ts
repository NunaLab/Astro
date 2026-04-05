/**
 * Validation Utilities
 *
 * Address and input validation functions.
 */

// ==================== Address Validation ====================

/**
 * Validate a Stellar public key (G...).
 */
export function isValidStellarAddress(address: string): boolean {
  if (!address || typeof address !== 'string') return false;
  // Stellar public keys start with 'G' and are 56 characters
  return /^G[A-Z2-7]{55}$/.test(address);
}

/**
 * Validate a Soroban contract ID (C...).
 */
export function isValidContractId(contractId: string): boolean {
  if (!contractId || typeof contractId !== 'string') return false;
  // Contract IDs start with 'C' and are 56 characters
  return /^C[A-Z2-7]{55}$/.test(contractId);
}

/**
 * Validate any Stellar address (public key or contract).
 */
export function isValidAddress(address: string): boolean {
  return isValidStellarAddress(address) || isValidContractId(address);
}

/**
 * Validate a Stellar transaction hash.
 */
export function isValidTransactionHash(hash: string): boolean {
  if (!hash || typeof hash !== 'string') return false;
  // Transaction hashes are 64 character hex strings
  return /^[a-fA-F0-9]{64}$/.test(hash);
}

// ==================== Amount Validation ====================

/**
 * Validate that an amount is a valid positive number.
 */
export function isValidAmount(amount: string | number): boolean {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return !isNaN(num) && isFinite(num) && num > 0;
}

/**
 * Validate that an amount is within range.
 */
export function isAmountInRange(
  amount: string | number,
  min: number,
  max: number
): boolean {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return isValidAmount(num) && num >= min && num <= max;
}

// ==================== URI Validation ====================

/**
 * Validate a logo URI (IPFS, HTTP, or data URI).
 */
export function isValidLogoURI(uri: string | undefined): boolean {
  if (!uri) return false;

  // Allow IPFS URIs
  if (uri.startsWith('ipfs://')) return true;

  // Allow data URIs
  if (uri.startsWith('data:image/')) return true;

  // Allow HTTP/HTTPS URLs
  try {
    const url = new URL(uri);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Sanitize a logo URI for display.
 */
export function sanitizeLogoURI(uri: string | undefined): string | undefined {
  if (!uri) return undefined;

  // Convert IPFS to gateway URL
  if (uri.startsWith('ipfs://')) {
    const hash = uri.replace('ipfs://', '');
    return `https://ipfs.io/ipfs/${hash}`;
  }

  return isValidLogoURI(uri) ? uri : undefined;
}

// ==================== Text Sanitization ====================

/**
 * Sanitize text input (remove HTML, trim, limit length).
 */
export function sanitizeText(text: string, maxLength: number = 1000): string {
  return text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/[<>]/g, '') // Remove < and >
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitize a token symbol.
 */
export function sanitizeSymbol(symbol: string): string {
  return symbol
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
}

/**
 * Sanitize a token name.
 */
export function sanitizeName(name: string): string {
  return sanitizeText(name, 64);
}

// ==================== Slippage Validation ====================

/**
 * Validate slippage tolerance (0.01% to 50%).
 */
export function isValidSlippage(slippage: number): boolean {
  return slippage >= 0.01 && slippage <= 50;
}

/**
 * Get default slippage based on token volatility.
 */
export function getDefaultSlippage(isVolatile: boolean = false): number {
  return isVolatile ? 1.0 : 0.5;
}

// ==================== Path Validation ====================

/**
 * Validate a swap path.
 */
export function isValidSwapPath(path: string[]): boolean {
  if (!Array.isArray(path) || path.length < 2) return false;
  return path.every(isValidAddress);
}

/**
 * Validate that path doesn't have duplicate tokens.
 */
export function hasNoDuplicatesInPath(path: string[]): boolean {
  const unique = new Set(path);
  return unique.size === path.length;
}
