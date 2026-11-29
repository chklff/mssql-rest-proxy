const test = require('node:test');
const assert = require('node:assert/strict');
const { createApiTokenAuth } = require('./auth');

const API_TOKEN = 'a'.repeat(32);

function invokeAuth(authenticate, authorization) {
    const result = {
        body: undefined,
        challenge: undefined,
        nextCalls: 0,
        statusCode: undefined
    };
    const req = {
        get(name) {
            assert.equal(name, 'authorization');
            return authorization;
        }
    };
    const res = {
        set(name, value) {
            assert.equal(name, 'WWW-Authenticate');
            result.challenge = value;
            return this;
        },
        status(statusCode) {
            result.statusCode = statusCode;
            return this;
        },
        json(body) {
            result.body = body;
            return this;
        }
    };

    authenticate(req, res, () => {
        result.nextCalls += 1;
    });

    return result;
}

test('rejects missing, malformed, and incorrect bearer credentials', () => {
    const authenticate = createApiTokenAuth(API_TOKEN);
    const rejectedHeaders = [
        undefined,
        '',
        `Basic ${API_TOKEN}`,
        `Bearer ${'b'.repeat(32)}`,
        `Bearer ${API_TOKEN} trailing`
    ];

    for (const header of rejectedHeaders) {
        assert.deepEqual(invokeAuth(authenticate, header), {
            body: { error: 'Unauthorized' },
            challenge: 'Bearer',
            nextCalls: 0,
            statusCode: 401
        });
    }
});

test('allows the configured bearer credential', () => {
    const authenticate = createApiTokenAuth(API_TOKEN);

    assert.deepEqual(invokeAuth(authenticate, `Bearer ${API_TOKEN}`), {
        body: undefined,
        challenge: undefined,
        nextCalls: 1,
        statusCode: undefined
    });
});

test('refuses weak token configuration', () => {
    assert.throws(() => createApiTokenAuth(undefined), /API_TOKEN/);
    assert.throws(() => createApiTokenAuth('short'), /API_TOKEN/);
    assert.throws(() => createApiTokenAuth(`${API_TOKEN} space`), /API_TOKEN/);
});
