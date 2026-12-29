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

async function registerUser(name, email, password = 'secret123') {
  return request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
}

async function run() {
  console.log(`Running CampusNotes API smoke tests against ${BASE_URL}`);

  // Public endpoints and listing/filtering behaviour
  const health = await request('/api/health');
  assert(health.status === 200 && health.body.status === 'ok', 'GET /api/health');

  const root = await request('/');
  assert(
    root.status === 200 && root.body.name === 'CampusNotes API',
    'GET / returns API information'
  );

  const stats = await request('/api/notes/stats');
  assert(stats.status === 200 && stats.body.totalNotes >= 3, 'GET /api/notes/stats has seeded notes');

  const unknownRoute = await request('/api/does-not-exist');
  assert(unknownRoute.status === 404, 'Unknown route returns 404');

  const list = await request('/api/notes?search=react');
  assert(
    list.status === 200 &&
      list.body.notes.some((note) => note.title.toLowerCase().includes('react')),
    'GET /api/notes?search=react filters notes'
  );

  const noMatchSearch = await request('/api/notes?search=zzzz_no_such_note_zzzz');
  assert(
    noMatchSearch.status === 200 &&
      noMatchSearch.body.notes.length === 0 &&
      noMatchSearch.body.total === 0,
    'GET /api/notes?search with no match returns an empty list'
  );

  const paginated = await request('/api/notes?page=1&limit=2');
  assert(
    paginated.status === 200 &&
      paginated.body.page === 1 &&
      paginated.body.limit === 2 &&
      paginated.body.notes.length === 2 &&
      paginated.body.pages >= 2,
    'GET /api/notes supports pagination metadata'
  );

  const bySubject = await request('/api/notes?subject=React');
  assert(
    bySubject.status === 200 &&
      bySubject.body.notes.length > 0 &&
      bySubject.body.notes.every((note) => note.subject === 'React'),
    'GET /api/notes?subject=React filters by subject'
  );

  const bySemester = await request('/api/notes?semester=Semester%205');
  assert(
    bySemester.status === 200 &&
      bySemester.body.notes.length > 0 &&
      bySemester.body.notes.every((note) => note.semester === 'Semester 5'),
    'GET /api/notes?semester=Semester%205 filters by semester'
  );

  const sortedByTitle = await request('/api/notes?sort=title&limit=50');
  const titles = sortedByTitle.body.notes.map((note) => note.title);
  assert(
    sortedByTitle.status === 200 &&
      titles.length > 0 &&
      JSON.stringify(titles) === JSON.stringify([...titles].sort()),
    'GET /api/notes?sort=title sorts notes by title'
  );

  const invalidId = await request('/api/notes/not-a-valid-id');
  assert(invalidId.status === 400, 'GET /api/notes/:id rejects invalid ids');

  const unknownId = await request('/api/notes/65f000000000000000000999');
  assert(unknownId.status === 404, 'GET /api/notes/:id returns 404 for missing notes');

  // Authentication and validation
  const missingFields = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'missing@example.com' })
  });
  assert(missingFields.status === 400, 'POST /api/auth/register requires all fields');

  const shortPassword = await registerUser(
    'Short Pass',
    `short_${Date.now()}@example.com`,
    '123'
  );
  assert(shortPassword.status === 400, 'POST /api/auth/register enforces password length');

  const email = `smoke_${Date.now()}@example.com`;
  const register = await registerUser('Smoke Tester', email);
  assert(
    register.status === 201 && Boolean(register.body.token) && register.body.user.email === email,
    'POST /api/auth/register'
  );

  const duplicateRegister = await registerUser('Duplicate Tester', email);
  assert(duplicateRegister.status === 409, 'POST /api/auth/register rejects duplicate emails');

  const meWithoutToken = await request('/api/auth/me');
  assert(meWithoutToken.status === 401, 'GET /api/auth/me requires authentication');

  const meWithInvalidToken = await request('/api/auth/me', {
    headers: { Authorization: 'Bearer invalid.token.value' }
  });
  assert(meWithInvalidToken.status === 401, 'GET /api/auth/me rejects invalid tokens');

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

  const otherUser = await registerUser(
    'Other Tester',
    `smoke_other_${Date.now()}@example.com`
  );
  assert(otherUser.status === 201 && Boolean(otherUser.body.token), 'POST /api/auth/register creates a second user');
  const otherAuthHeaders = { Authorization: `Bearer ${otherUser.body.token}` };

  // Upload validation and PDF handling
  const uploadWithoutAuth = await request('/api/notes', { method: 'POST' });
  assert(uploadWithoutAuth.status === 401, 'POST /api/notes requires authentication');

  const missingFileForm = new FormData();
  missingFileForm.append('title', 'No File');
  missingFileForm.append('subject', 'Testing');
  const uploadWithoutFile = await request('/api/notes', {
    method: 'POST',
    headers: authHeaders,
    body: missingFileForm
  });
  assert(uploadWithoutFile.status === 400, 'POST /api/notes requires a PDF file');

  const nonPdfForm = new FormData();
  nonPdfForm.append('title', 'Not a PDF');
  nonPdfForm.append('subject', 'Testing');
  nonPdfForm.append(
    'file',
    new Blob(['plain text'], { type: 'text/plain' }),
    'notes.txt'
  );
  const uploadNonPdf = await request('/api/notes', {
    method: 'POST',
    headers: authHeaders,
    body: nonPdfForm
  });
  assert(uploadNonPdf.status === 400, 'POST /api/notes rejects non-PDF uploads');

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
  assert(
    (download.headers.get('content-disposition') || '').startsWith('attachment;'),
    'GET /api/notes/:id/download sets attachment disposition'
  );

  const inlinePreview = await fetch(`${BASE_URL}/api/notes/${noteId}/download?inline=1`);
  assert(
    inlinePreview.status === 200 &&
      (inlinePreview.headers.get('content-disposition') || '').startsWith('inline;'),
    'GET /api/notes/:id/download?inline=1 sets inline disposition'
  );

  // Bookmarks
  const bookmarkWithoutAuth = await request(`/api/notes/${noteId}/bookmark`, {
    method: 'POST'
  });
  assert(bookmarkWithoutAuth.status === 401, 'POST /api/notes/:id/bookmark requires authentication');

  const bookmark = await request(`/api/notes/${noteId}/bookmark`, {
    method: 'POST',
    headers: authHeaders
  });
  assert(
    bookmark.status === 200 && bookmark.body.bookmarked === true,
    'POST /api/notes/:id/bookmark adds bookmark'
  );

  const unbookmark = await request(`/api/notes/${noteId}/bookmark`, {
    method: 'POST',
    headers: authHeaders
  });
  assert(
    unbookmark.status === 200 && unbookmark.body.bookmarked === false,
    'POST /api/notes/:id/bookmark toggles bookmark off'
  );

  const rebookmark = await request(`/api/notes/${noteId}/bookmark`, {
    method: 'POST',
    headers: authHeaders
  });
  assert(
    rebookmark.status === 200 && rebookmark.body.bookmarked === true,
    'POST /api/notes/:id/bookmark toggles bookmark back on'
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

  // Ownership, updates and deletion
  const update = await request(`/api/notes/${noteId}`, {
    method: 'PUT',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Smoke Test Notes (Updated)' })
  });
  assert(
    update.status === 200 && update.body.title === 'Smoke Test Notes (Updated)',
    'PUT /api/notes/:id updates note metadata'
  );

  const updateOther = await request(`/api/notes/${noteId}`, {
    method: 'PUT',
    headers: { ...otherAuthHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Hijacked Title' })
  });
  assert(updateOther.status === 403, 'PUT /api/notes/:id rejects non-owner edits');

  const forbidden = await request(`/api/notes/${noteId}`, {
    method: 'DELETE'
  });
  assert(forbidden.status === 401, 'DELETE /api/notes/:id requires authentication');

  const deleteOther = await request(`/api/notes/${noteId}`, {
    method: 'DELETE',
    headers: otherAuthHeaders
  });
  assert(deleteOther.status === 403, 'DELETE /api/notes/:id rejects non-owner deletion');

  const remove = await request(`/api/notes/${noteId}`, {
    method: 'DELETE',
    headers: authHeaders
  });
  assert(remove.status === 200, 'DELETE /api/notes/:id deletes owned note');

  const afterDelete = await request(`/api/notes/${noteId}`);
  assert(afterDelete.status === 404, 'Deleted note is no longer found');

  const myNotesAfterDelete = await request('/api/notes/my', { headers: authHeaders });
  assert(
    myNotesAfterDelete.status === 200 &&
      !myNotesAfterDelete.body.notes.some((note) => note._id === noteId),
    'Deleted note is removed from my uploads'
  );

  const bookmarksAfterDelete = await request('/api/notes/bookmarks', {
    headers: authHeaders
  });
  assert(
    bookmarksAfterDelete.status === 200 &&
      !bookmarksAfterDelete.body.notes.some((note) => note._id === noteId),
    'Deleted note is removed from bookmarks'
  );

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run().catch((error) => {
  console.error('Smoke test crashed:', error);
  process.exit(1);
});
