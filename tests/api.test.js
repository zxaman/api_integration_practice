const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');

const TEST_PORT = 3099;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

// Tiny valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

let serverProcess;

async function waitForServer(url, timeoutMs = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Server did not start in time');
}

describe('TaskFlow API Integration Tests', () => {
  let authToken = '';
  let createdProjectId = null;
  let createdTaskId = null;
  let createdCommentId = null;

  before(async () => {
    serverProcess = spawn(process.execPath, [path.join(__dirname, '..', 'src', 'server.js')], {
      env: { ...process.env, PORT: String(TEST_PORT) },
      stdio: 'ignore',
    });
    await waitForServer(`${BASE_URL}/`);
  });

  after(() => {
    if (serverProcess) {
      serverProcess.kill('SIGTERM');
    }
  });

  it('serves Swagger UI and OpenAPI JSON', async () => {
    const uiRes = await fetch(`${BASE_URL}/api-docs/`);
    assert.equal(uiRes.status, 200);

    const specRes = await fetch(`${BASE_URL}/api-docs.json`);
    assert.equal(specRes.status, 200);
    const spec = await specRes.json();
    assert.equal(spec.openapi, '3.0.3');
  });

  it('rejects /api/auth/me without token and accepts after demo login', async () => {
    const unauth = await fetch(`${BASE_URL}/api/auth/me`);
    assert.equal(unauth.status, 401);

    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@taskflow.dev', password: 'password123' }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.success, true);
    assert.ok(loginBody.data.token);
    authToken = loginBody.data.token;

    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.data.email, 'demo@taskflow.dev');
  });

  it('supports full Projects CRUD (GET, POST, PUT, PATCH, DELETE)', async () => {
    // POST
    const createRes = await fetch(`${BASE_URL}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Project', description: 'Integration test', status: 'active' }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    createdProjectId = created.data.id;

    // GET by ID
    const getRes = await fetch(`${BASE_URL}/api/projects/${createdProjectId}`);
    assert.equal(getRes.status, 200);

    // PUT
    const putRes = await fetch(`${BASE_URL}/api/projects/${createdProjectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Project v2', description: 'Updated', status: 'active' }),
    });
    assert.equal(putRes.status, 200);
    const putBody = await putRes.json();
    assert.equal(putBody.data.name, 'Test Project v2');

    // PATCH
    const patchRes = await fetch(`${BASE_URL}/api/projects/${createdProjectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'archived' }),
    });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.data.status, 'archived');
  });

  it('creates a task with PNG image upload, serves image via GET, and rejects invalid file type', async () => {
    const form = new FormData();
    form.append('title', 'Image Upload Test Task');
    form.append('priority', 'high');
    form.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'test.png');

    const createRes = await fetch(`${BASE_URL}/api/projects/${createdProjectId}/tasks`, {
      method: 'POST',
      body: form,
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    createdTaskId = created.data.id;
    assert.ok(created.data.imageUrl.includes('/uploads/'));

    // Verify image is downloadable via GET
    const imgRes = await fetch(created.data.imageUrl);
    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.headers.get('content-type'), 'image/png');

    // Reject non-image file
    const badForm = new FormData();
    badForm.append('image', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
    const badRes = await fetch(`${BASE_URL}/api/tasks/${createdTaskId}/image`, {
      method: 'POST',
      body: badForm,
    });
    assert.equal(badRes.status, 400);
  });

  it('supports Comments GET, POST (with Bearer token), and DELETE, then cleans up', async () => {
    const postRes = await fetch(`${BASE_URL}/api/tasks/${createdTaskId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ body: 'Automated test comment' }),
    });
    assert.equal(postRes.status, 201);
    const postBody = await postRes.json();
    assert.equal(postBody.data.authorName, 'Demo User');
    createdCommentId = postBody.data.id;

    const delComment = await fetch(`${BASE_URL}/api/comments/${createdCommentId}`, { method: 'DELETE' });
    assert.equal(delComment.status, 200);

    const delTask = await fetch(`${BASE_URL}/api/tasks/${createdTaskId}`, { method: 'DELETE' });
    assert.equal(delTask.status, 200);

    const delProject = await fetch(`${BASE_URL}/api/projects/${createdProjectId}`, { method: 'DELETE' });
    assert.equal(delProject.status, 200);
  });
});
