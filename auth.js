const { createHash, timingSafeEqual } = require('crypto');

const MIN_API_TOKEN_BYTES = 32;

function hashToken(token) {
    return createHash('sha256').update(token, 'utf8').digest();
}

function createApiTokenAuth(apiToken) {
    if (
        typeof apiToken !== 'string' ||
        Buffer.byteLength(apiToken, 'utf8') < MIN_API_TOKEN_BYTES ||
        /\s/u.test(apiToken)
    ) {
        throw new Error('API_TOKEN must be a whitespace-free value of at least 32 bytes');
    }

    const expectedTokenHash = hashToken(apiToken);

    return function requireApiToken(req, res, next) {
        const authorization = req.get('authorization');
        const match = typeof authorization === 'string'
            ? /^Bearer ([^\s]+)$/i.exec(authorization)
            : null;
        const suppliedTokenHash = match ? hashToken(match[1]) : null;

        if (
            suppliedTokenHash === null ||
            !timingSafeEqual(suppliedTokenHash, expectedTokenHash)
        ) {
            res.set('WWW-Authenticate', 'Bearer');
            return res.status(401).json({ error: 'Unauthorized' });
        }

        return next();
    };
}

module.exports = { createApiTokenAuth };
