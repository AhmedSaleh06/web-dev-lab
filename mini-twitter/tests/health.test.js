import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../server/app.js';

test('GET /api/health returns 200 and status ok', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve, reject) =>
    server.close(error => error ? reject(error) : resolve())));
  await new Promise((resolve, reject) => {
    if (server.listening) return resolve();
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});
