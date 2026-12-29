const BASE_URL = (process.env.API_URL || 'http://localhost:5200').replace(/\/$/, '');

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${label}`);
  } else {
    failed += 1;
    console.error(`  FAIL  ${label}`);
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json')
    ? await response.json()
    : await response.text();
  return { status: response.status, body, headers: response.headers };
}

function makePdf() {
  return Buffer.from(
    '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n',
    'latin1'
  );
}

async function run() {
  console.log(`Running CampusNotes API smoke tests against ${BASE_URL}`);

  const health = await request('/api/health');
  assert(health.status === 200 && health.body.status === 'ok', 'GET /api/health');

  const stats = await request('/api/notes/stats');
  assert(stats.status === 200 && stats.body.totalNotes >= 3, 'GET /api/notes/stats has seeded notes');

  const list = await request('/api/notes?search=react');
  assert(
    list.status === 200 &&
      list.body.notes.some((note) => note.title.toLowerCase().includes('react')),
    'GET /api/notes?search=react filters notes'
  );

  const email = `smoke_${Date.now()}@example.com`;
  const register = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Smoke Tester', email, password: 'secret123' })
  });
  assert(
    register.status === 201 && Boolean(register.body.token) && register.body.user.email === email,
    'POST /api/auth/register'
  );

  const token = register.body.token;
  const authHeaders = { Authorization: `Bearer ${token}` };

  const me = await request('/api/auth/me', { headers: authHeaders });
  assert(me.status === 200 && me.body.user.email === email, 'GET /api/auth/me');

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secret123' })
  });
  assert(login.status === 200 && Boolean(login.body.token), 'POST /api/auth/login');

  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'wrongpassword' })
  });
  assert(badLogin.status === 401, 'POST /api/auth/login rejects wrong password');

  const form = new FormData();
  form.append('title', 'Smoke Test Notes');
  form.append('subject', 'Testing');
  form.append('semester', 'Semester 5');
  form.append('description', 'Uploaded by the automated smoke test');
  form.append('tags', 'testing, api, smoke');
  form.append('file', new Blob([makePdf()], { type: 'application/pdf' }), 'Smoke-Test.pdf');

  const created = await request('/api/notes', {
    method: 'POST',
    headers: authHeaders,
    body: form
  });
  assert(
    created.status === 201 && created.body.title === 'Smoke Test Notes',
    'POST /api/notes uploads a PDF'
  );

  const noteId = created.body._id;

  const detail = await request(`/api/notes/${noteId}`);
  assert(detail.status === 200 && detail.body._id === noteId, 'GET /api/notes/:id');

  const download = await fetch(`${BASE_URL}/api/notes/${noteId}/download`);
  const downloadBuffer = Buffer.from(await download.arrayBuffer());
  assert(
    download.status === 200 &&
      download.headers.get('content-type').includes('application/pdf') &&
      downloadBuffer.subarray(0, 5).toString() === '%PDF-',
    'GET /api/notes/:id/download returns a PDF'
  );

  const bookmark = await request(`/api/notes/${noteId}/bookmark`, {
    method: 'POST',
    headers: authHeaders
  });
  assert(
    bookmark.status === 200 && bookmark.body.bookmarked === true,
    'POST /api/notes/:id/bookmark adds bookmark'
  );

  const bookmarks = await request('/api/notes/bookmarks', { headers: authHeaders });
  assert(
    bookmarks.status === 200 && bookmarks.body.notes.some((note) => note._id === noteId),
    'GET /api/notes/bookmarks lists bookmarked notes'
  );

  const myNotes = await request('/api/notes/my', { headers: authHeaders });
  assert(
    myNotes.status === 200 && myNotes.body.notes.some((note) => note._id === noteId),
    'GET /api/notes/my lists uploaded notes'
  );

  const update = await request(`/api/notes/${noteId}`, {
    method: 'PUT',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Smoke Test Notes (Updated)' })
  });
  assert(
    update.status === 200 && update.body.title === 'Smoke Test Notes (Updated)',
    'PUT /api/notes/:id updates note metadata'
  );

  const forbidden = await request(`/api/notes/${noteId}`, {
    method: 'DELETE'
  });
  assert(forbidden.status === 401, 'DELETE /api/notes/:id requires authentication');

  const remove = await request(`/api/notes/${noteId}`, {
    method: 'DELETE',
    headers: authHeaders
  });
  assert(remove.status === 200, 'DELETE /api/notes/:id deletes owned note');

  const afterDelete = await request(`/api/notes/${noteId}`);
  assert(afterDelete.status === 404, 'Deleted note is no longer found');

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch((error) => {
  console.error('Smoke test crashed:', error);
  process.exit(1);
});
