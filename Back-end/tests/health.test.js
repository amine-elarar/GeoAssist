const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../src/app.js');

test('GET /api/test returns the health message', async () => {
    const response = await request(app).get('/api/test');

    assert.equal(response.status, 200);
    assert.equal(response.text, 'Server works');
});
