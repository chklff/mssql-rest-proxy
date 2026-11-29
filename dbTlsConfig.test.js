const assert = require('assert');
const { getTrustServerCertificate } = require('./dbTlsConfig');

assert.strictEqual(getTrustServerCertificate({}), false);
assert.strictEqual(
    getTrustServerCertificate({ NODE_ENV: 'production', TRUST_SERVER: 'false' }),
    false
);
assert.strictEqual(
    getTrustServerCertificate({ NODE_ENV: 'development', TRUST_SERVER: 'true' }),
    true
);
assert.throws(
    () => getTrustServerCertificate({ NODE_ENV: 'production', TRUST_SERVER: 'true' }),
    /only permitted when NODE_ENV=development/
);
assert.throws(
    () => getTrustServerCertificate({ TRUST_SERVER: 'true' }),
    /only permitted when NODE_ENV=development/
);
