import type { TokenBucketOptions, RateLimiter } from "./types.js";
export function createTokenBucket(
    options: TokenBucketOptions
): RateLimiter {
    const { capacity, refillRate } = options;
    const now = options.now ?? Date.now;
    // Validate configuration
    if (capacity <= 0) {
        throw new Error("Capacity must be greater than 0");
    }
    if (refillRate <= 0) {
        throw new Error("Refill rate must be greater than 0");
    }
    // Store individual bucket state for each key
    const buckets = new Map<
        string,
        { tokens: number; lastUpdated: number }
    >();
    return {
        consume(key: string) {
            const currentTime = now();
            // Initialize bucket for a new key
            if (!buckets.has(key)) {
                buckets.set(key, {
                    tokens: capacity,
                    lastUpdated: currentTime
                });
            }
            const bucket = buckets.get(key)!;
            // Calculate elapsed time in seconds
            const elapsedSeconds =
                (currentTime - bucket.lastUpdated) / 1000;
            // Refill tokens
            bucket.tokens = Math.min(
                capacity,
                bucket.tokens + elapsedSeconds * refillRate
            );
            // Update timestamp
            bucket.lastUpdated = currentTime;
            // Consume one token if available
            if (bucket.tokens >= 1) {
                bucket.tokens--;
                return {
                    allowed: true,
                    remaining: Math.floor(bucket.tokens),
                    retryAfterMs: 0
                };
            }
            // Rejected-request behavior needs the rest of your spec.
            return {
                allowed: false,
                remaining: Math.floor(bucket.tokens),
                retryAfterMs: Math.ceil(
                    ((1 - bucket.tokens) / refillRate) * 1000
                )
            };
        }
    };
}
