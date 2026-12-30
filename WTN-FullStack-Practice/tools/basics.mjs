import assert from 'node:assert/strict';
const url = 'http://127.0.0.1:8090/students';
const body = { studentName: 'Leela', email: 'leela@example.org', department: 'CSE', marks: 88 };
async function api(method, path = '', input, status = 200) {
  const res = await fetch(url + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  assert.equal(res.status, status);
  const result = res.status === 204 ? null : await res.json();
  console.log(method, '/students' + path, status, result || '');
  return result;
}
const row = await api('POST', '', body, 201);
const path = '/' + row.studentId;
await api('GET');
await api('GET', path);
assert.equal((await api('PUT', path, { ...body, marks: 95 })).marks, 95);
await api('DELETE', path, undefined, 204);
