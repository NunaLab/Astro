/**
 * Error Types
 *
 * Unified error handling across the Astro ecosystem.
 */

// ==================== Error Codes ====================

export enum AstroErrorCode {
  // General (1-99)
  NotInitialized = 1,
  AlreadyInitialized = 2,
  Unauthorized = 3,
  InvalidAmount = 4,
  ContractPaused = 17,
  ReentrancyDetected = 18,

  // Liquidity (5-10)
  InsufficientLiquidity = 5,
  InsufficientBalance = 6,

  // Swap (7-15)
  SlippageExceeded = 7,
  DeadlineExpired = 8,
  IdenticalTokens = 9,
  InvalidPath = 13,
  InsufficientOutputAmount = 20,
  ExcessiveInputAmount = 21,

  // Pair/Pool (10-12)
  PairExists = 10,
  PairNotFound = 11,
  PoolNotFound = 12,

  // Math (14-16, 19)
  Overflow = 14,
  Underflow = 15,
  DivisionByZero = 16,
  InvalidFee = 19,

  // Aggregator (22-23)
  ProtocolNotFound = 22,
  NoRouteFound = 23,

  // Graduation (24-27)
  TokenNotGraduated = 24,
  AlreadyGraduated = 25,
  InvalidLaunchpad = 26,
  GraduationThresholdNotMet = 27,
}

// ==================== Error Messages ====================

export const ERROR_MESSAGES: Record<number, string> = {
  1: 'Contract not initialized',
  2: 'Contract already initialized',
  3: 'Unauthorized access',
  4: 'Invalid amount',
  5: 'Insufficient liquidity',
  6: 'Insufficient balance',
  7: 'Slippage tolerance exceeded',
  8: 'Transaction deadline expired',
  9: 'Identical tokens provided',
  10: 'Pair already exists',
  11: 'Pair not found',
  12: 'Pool not found',
  13: 'Invalid swap path',
  14: 'Arithmetic overflow',
  15: 'Arithmetic underflow',
  16: 'Division by zero',
  17: 'Contract is paused',
  18: 'Reentrancy detected',
  19: 'Invalid fee configuration',
  20: 'Insufficient output amount',
  21: 'Excessive input amount',
  22: 'Protocol not found',
  23: 'No route found for swap',
  24: 'Token not graduated',
  25: 'Token already graduated',
  26: 'Invalid launchpad address',
  27: 'Graduation threshold not met',
};

// ==================== Error Classes ====================

export class AstroError extends Error {
  code: AstroErrorCode | string;
  details?: unknown;

  constructor(message: string, code: AstroErrorCode | string, details?: unknown) {
    super(message);
    this.name = 'AstroError';
    this.code = code;
    this.details = details;
  }

  static fromCode(code: number): AstroError {
    const message = ERROR_MESSAGES[code] || `Unknown error (code: ${code})`;
    return new AstroError(message, code as AstroErrorCode);
  }
}

// ==================== Utility Functions ====================

export function parseContractError(code: number): {
  code: number;
  message: string;
  category: string;
} {
  const message = ERROR_MESSAGES[code] || `Unknown error (code: ${code})`;

  let category = 'UNKNOWN';
  if (code >= 1 && code <= 4) category = 'GENERAL';
  else if (code >= 5 && code <= 6) category = 'LIQUIDITY';
  else if (code >= 7 && code <= 9) category = 'SWAP';
  else if (code >= 10 && code <= 12) category = 'POOL';
  else if (code >= 14 && code <= 16) category = 'MATH';
  else if (code >= 17 && code <= 19) category = 'SECURITY';
  else if (code >= 20 && code <= 21) category = 'SWAP';
  else if (code >= 22 && code <= 23) category = 'AGGREGATOR';
  else if (code >= 24 && code <= 27) category = 'GRADUATION';

  return { code, message, category };
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AstroError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'An unknown error occurred';
}
