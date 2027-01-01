/**
 * Returns the current timestamp in milliseconds.
 * Injectable so tests can control time deterministically.
 */
export type Clock = () => number;

/**
 * Outcome of checking and consuming rate-limit capacity for a key.
 */
export interface RateLimitResult {
  /** True when the request is permitted; false when rate limited. */
  allowed: boolean;
  /** Remaining requests or tokens available immediately after this call. */
  remaining: number;
  /** Milliseconds until a retry could succeed (0 when allowed). */
  retryAfterMs: number;
}

/**
 * Common interface implemented by all rate-limiting algorithms.
 */
export interface RateLimiter {
  consume(key: string): RateLimitResult | Promise<RateLimitResult>;
}

/**
 * Configuration for the Token Bucket rate limiter (Milestone 1).
 */
export interface TokenBucketOptions {
  /** Maximum number of tokens the bucket can hold (burst capacity). */
  capacity: number;
  /** Number of tokens added per second. */
  refillRate: number;
  /** Optional clock source in milliseconds (defaults to Date.now). */
  now?: Clock;
}

/**
 * Configuration for the Sliding Window Counter rate limiter (Milestone 2).
 */
export interface SlidingWindowOptions {
  /** Maximum number of requests allowed within a window. */
  limit: number;
  /** Window duration in milliseconds. */
  windowMs: number;
  /** Optional clock source in milliseconds (defaults to Date.now). */
  now?: Clock;
}

/**
 * Minimal structural request shape compatible with Node's http.IncomingMessage
 * or framework requests without requiring external framework types.
 */
export interface RateLimitRequest {
  headers?: Record<string, string | string[] | undefined>;
  socket?: {
    remoteAddress?: string;
  };
  ip?: string;
}

/**
 * Minimal structural response shape compatible with Node's http.ServerResponse.
 */
export interface RateLimitResponse {
  statusCode: number;
  setHeader(name: string, value: string | number): void;
  end(chunk?: string): void;
}

export type NextFunction = (err?: unknown) => void;

export type RateLimitMiddleware = (
  req: RateLimitRequest,
  res: RateLimitResponse,
  next: NextFunction,
) => Promise<void>;

/**
 * Options for the HTTP middleware wrapper.
 */
export interface RateLimitMiddlewareOptions {
  /**
   * Derives the rate-limit key from an incoming request
   * (e.g. IP address or API key).
   */
  keyGenerator?: (req: RateLimitRequest) => string;
}
