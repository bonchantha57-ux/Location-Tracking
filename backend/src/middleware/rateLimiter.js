// Simple, high-performance in-memory rate limiter to protect auth endpoints
const rateLimitMap = new Map();

// Periodic cleanup every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rateLimitMap.entries()) {
    if (now - data.resetTime > 60000) {
      rateLimitMap.delete(ip);
    }
  }
}, 300000);

export function authRateLimiter(maxRequests = 20, windowMs = 60000) {
  return (req, res, next) => {
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    if (!entry || now - entry.resetTime > windowMs) {
      rateLimitMap.set(ip, { count: 1, resetTime: now });
      return next();
    }

    if (entry.count >= maxRequests) {
      return res.status(429).json({
        error: 'Too many authentication attempts. Please wait a minute before trying again.'
      });
    }

    entry.count += 1;
    return next();
  };
}
