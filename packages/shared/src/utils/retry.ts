/**
 * Retry Utilities
 *
 * Unified retry/backoff logic for the Astro Protocol ecosystem.
 */

// ==================== Configuration ====================

export interface RetryConfig {
  /** Maximum number of retry attempts */
  maxRetries: number;
  /** Base delay in milliseconds */
  baseDelayMs: number;
  /** Maximum delay in milliseconds */
  maxDelayMs: number;
  /** Exponential backoff factor */
  backoffFactor: number;
  /** Whether to add jitter to delays */
  jitter: boolean;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  backoffFactor: 2,
  jitter: true,
};

// ==================== Error Classification ====================

/**
 * Check if an error is retryable (transient).
 * Network errors, timeouts, and rate limits are typically retryable.
 */
export function isRetryableError(error: unknown): boolean {
  if (error === null || error === undefined) return false;

  // Check error codes
  if (typeof error === 'object' && error !== null) {
    const errorObj = error as Record<string, unknown>;

    // Network/connection errors
    const code = errorObj.code as string | undefined;
    if (code) {
      const retryableCodes = [
        'ECONNRESET',
        'ECONNREFUSED',
        'ETIMEDOUT',
        'ENOTFOUND',
        'EAI_AGAIN',
        'EPIPE',
        'EHOSTUNREACH',
        'ENETUNREACH',
      ];
      if (retryableCodes.includes(code)) return true;
    }

    // HTTP status codes
    const status = errorObj.status as number | undefined;
    if (status) {
      // 429 (rate limit), 502, 503, 504 (server errors)
      if ([429, 502, 503, 504].includes(status)) return true;
    }

    // Soroban-specific transient errors
    const message = (errorObj.message as string) || '';
    const transientPatterns = [
      /timeout/i,
      /rate.?limit/i,
      /too many requests/i,
      /temporarily unavailable/i,
      /network error/i,
      /fetch failed/i,
      /ECONNRESET/i,
    ];
    if (transientPatterns.some((pattern) => pattern.test(message))) {
      return true;
    }
  }

  return false;
}

// ==================== Delay Calculation ====================

/**
 * Calculate delay for a given attempt using exponential backoff.
 */
export function calculateBackoffDelay(
  attempt: number,
  config: Partial<RetryConfig> = {}
): number {
  const { baseDelayMs, maxDelayMs, backoffFactor, jitter } = {
    ...DEFAULT_RETRY_CONFIG,
    ...config,
  };

  // Exponential backoff: baseDelay * factor^attempt
  let delay = baseDelayMs * Math.pow(backoffFactor, attempt);

  // Cap at max delay
  delay = Math.min(delay, maxDelayMs);

  // Add jitter (±25%)
  if (jitter) {
    const jitterRange = delay * 0.25;
    delay = delay - jitterRange + Math.random() * jitterRange * 2;
  }

  return Math.floor(delay);
}

// ==================== Retry Functions ====================

/**
 * Execute an async operation with retry logic.
 *
 * @param operation - The async operation to execute
 * @param config - Retry configuration
 * @param operationName - Optional name for logging
 * @returns The operation result
 * @throws The last error if all retries fail
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  config: Partial<RetryConfig> = {},
  operationName?: string
): Promise<T> {
  const { maxRetries } = { ...DEFAULT_RETRY_CONFIG, ...config };
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      // Don't retry non-retryable errors
      if (!isRetryableError(error)) {
        throw error;
      }

      // Don't retry if we've exhausted attempts
      if (attempt === maxRetries) {
        break;
      }

      // Calculate and apply delay
      const delay = calculateBackoffDelay(attempt, config);

      if (operationName) {
        console.warn(
          `[Retry] ${operationName} failed (attempt ${attempt + 1}/${maxRetries + 1}), ` +
            `retrying in ${delay}ms...`
        );
      }

      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Execute an async operation with timeout.
 *
 * @param operation - The async operation to execute
 * @param timeoutMs - Timeout in milliseconds
 * @param operationName - Optional name for error messages
 * @returns The operation result
 * @throws TimeoutError if operation exceeds timeout
 */
export async function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number,
  operationName = 'Operation'
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`${operationName} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId!);
  }
}

/**
 * Execute an async operation with both retry and timeout.
 *
 * @param operation - The async operation to execute
 * @param options - Combined retry and timeout options
 * @returns The operation result
 */
export async function withRetryAndTimeout<T>(
  operation: () => Promise<T>,
  options: {
    retry?: Partial<RetryConfig>;
    timeoutMs?: number;
    operationName?: string;
  } = {}
): Promise<T> {
  const { retry = {}, timeoutMs = 30000, operationName } = options;

  return withRetry(
    () => withTimeout(operation(), timeoutMs, operationName),
    retry,
    operationName
  );
}

// ==================== Helpers ====================

/**
 * Sleep for a specified duration.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
