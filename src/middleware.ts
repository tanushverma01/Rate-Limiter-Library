import type {
    RateLimiter,
    RateLimitMiddlewareOptions,
    RateLimitMiddleware,
    RateLimitRequest,
    RateLimitResult
} from "./types.js";

function extractClientKey(
    req: RateLimitRequest,
    keyGenerator?: (req: RateLimitRequest) => string
): string {
    if (keyGenerator) {
        return keyGenerator(req);
    }

    const ip = req.ip?.trim();
    if (ip) {
        return ip;
    }

    const forwarded = req.headers?.["x-forwarded-for"];
    const firstHeader = Array.isArray(forwarded) ? forwarded[0] : forwarded;
    const forwardedIp = firstHeader?.split(",")[0]?.trim();
    if (forwardedIp) {
        return forwardedIp;
    }

    return req.socket?.remoteAddress || "unknown";
}

export function createRateLimitMiddleware(
    limiter: RateLimiter,
    options?: RateLimitMiddlewareOptions
): RateLimitMiddleware {
    return async (req, res, next) => {
        // 1. Extract client key
        const key = extractClientKey(req, options?.keyGenerator);

        // 2. Consume token / quota
        let result: RateLimitResult;
        try {
            result = await limiter.consume(key);
        } catch (err) {
            next(err);
            return;
        }

        // 3. Always set remaining tokens header
        res.setHeader(
            "X-RateLimit-Remaining",
            result.remaining.toString()
        );

        // 4. Allow request
        if (result.allowed) {
            next();
            return;
        }

        // 5. Reject request
        const retryAfterSeconds = Math.ceil(
            result.retryAfterMs / 1000
        );
        res.setHeader(
            "Retry-After",
            retryAfterSeconds.toString()
        );
        res.statusCode = 429;
        res.end("Too Many Requests");
    };
}
