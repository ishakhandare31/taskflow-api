/**
 * ╔════════════════════════════════════════════════════════════════════════════╗
 * ║                    TaskFlow API - Security Middleware                      ║
 * ║                         Security Headers & Protection                      ║
 * ╚════════════════════════════════════════════════════════════════════════════╝
 */

/**
 * Security headers middleware
 * Adds important security headers to all responses
 */
export const securityHeaders = (req, res, next) => {
    // Prevent MIME type sniffing
    res.set('X-Content-Type-Options', 'nosniff');

    // Prevent clickjacking attacks
    res.set('X-Frame-Options', 'DENY');

    // Enable XSS protection
    res.set('X-XSS-Protection', '1; mode=block');

    // Content Security Policy
    res.set('Content-Security-Policy', "default-src 'self'");

    // HSTS - Force HTTPS
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

    // Referrer policy
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Permissions policy
    res.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    next();
};

/**
 * Request validation middleware
 * Validates request content type
 */
export const validateContentType = (req, res, next) => {
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        const contentType = req.get('Content-Type');
        if (!contentType || !contentType.includes('application/json')) {
            return res.status(415).json({
                error: 'Unsupported Media Type',
                message: 'Content-Type must be application/json'
            });
        }
    }
    next();
};

/**
 * Input sanitization middleware
 * Removes potentially dangerous characters
 */
export const sanitizeInput = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string') {
                req.body[key] = req.body[key]
                    .replace(/<script[^>]*>.*?<\/script>/gi, '')
                    .replace(/<[^>]+>/g, '')
                    .trim();
            }
        });
    }
    next();
};