function getTrustServerCertificate(env = process.env) {
    const bypassRequested = env.TRUST_SERVER === 'true';

    if (bypassRequested && env.NODE_ENV !== 'development') {
        throw new Error('TRUST_SERVER=true is only permitted when NODE_ENV=development');
    }

    return bypassRequested;
}

module.exports = { getTrustServerCertificate };
