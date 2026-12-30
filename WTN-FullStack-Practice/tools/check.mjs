// Run on a disposable local lab database. The sample records are kept for the UI demo.
import assert from 'node:assert/strict';
const base = process.env.API_BASE || 'http://127.0.0.1:8080/api';
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
async function call(path, method = 'GET', body, token, status = 200, origin = base) {
  const response = await fetch(origin + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.text();
  assert.equal(
    response.status,
    status,
    method +
      ' ' +
      path +
      ' expected ' +
      status +
      ' received ' +
      response.status +
      ' ' +
      data.substring(0, 220),
  );
  console.log(method, path, '→', response.status);
  return data ? JSON.parse(data) : null;
}
const login = async (username) =>
  (
    await call('/auth/login', 'POST', {
      username,
      password: process.env[username.toUpperCase() + '_PASSWORD'],
    })
  ).token;
const admin = await login('admin'),
  student = await login('student'),
  faculty = await login('faculty');
const get = (path) => call(path, 'GET', null, admin);
const example = {
  studentName: 'Anika Rao',
  email: 'anika@example.org',
  department: 'CSE',
  marks: 92,
  city: 'Hyderabad',
  courses: ['Java', 'Databases'],
  gender: 'Female',
  rollNumber: 'CS-101',
};
await call('/students', 'GET', null, undefined, 401);
await call('/students', 'POST', example, student, 403);
await call('/students', 'POST', { ...example, marks: 101 }, admin, 400);
await call('/students/9000000', 'GET', null, admin, 404);
const list = (await get('/students?size=100')).content;
const rows = [];
for (const [i, name] of [
  'Anika Rao',
  'Dev Mehta',
  'Isha Nair',
  'Rohan Sen',
  'Tara Iyer',
].entries()) {
  const body = {
    ...example,
    studentName: name,
    gender: i % 2 ? 'Male' : 'Female',
    department: ['CSE', 'ECE', 'IT', 'CSE', 'ECE'][i],
    email: name.split(' ')[0].toLowerCase() + '@example.org',
    rollNumber: 'CS-' + (101 + i),
    marks: [92, 84, 96, 73, 89][i],
  };
  const row =
    list.find((s) => s.email === body.email) || (await call('/students', 'POST', body, admin, 201));
  assert.equal(row.department, body.department);
  assert.deepEqual(row.courses, ['Databases', 'Java']);
  rows.push(row);
}
await call('/students', 'POST', example, admin, 409);
const id = rows[0].studentId;
assert.equal((await get('/students/' + id)).email, example.email);
const tmp = await call(
  '/students',
  'POST',
  {
    ...example,
    email: 'temporary' + Date.now() + '@example.org',
    rollNumber: 'T' + Date.now(),
    studentName: 'Lab sample',
  },
  admin,
  201,
);
await call(
  '/students/' + tmp.studentId,
  'PUT',
  {
    ...example,
    email: tmp.email,
    rollNumber: tmp.rollNumber,
    marks: 80,
    studentName: 'Lab sample',
  },
  admin,
);
await call('/students/' + tmp.studentId, 'DELETE', null, admin, 204);
const paged = await get('/students?sort=marks&direction=desc&size=2&department=CSE&min=80');
assert.ok(
  paged.content.length && paged.content.every((s) => s.department === 'CSE' && s.marks > 80),
);
console.log('Department report', await get('/departments/results'));
const courses = await get('/courses');
for (const [code, title, credits] of [
  ['CS101', 'Java programming', 4],
  ['CS203', 'Database systems', 3],
  ['CS310', 'Web development', 4],
]) {
  if (!courses.some((c) => c.code === code))
    courses.push(await call('/courses', 'POST', { code, title, credits }, admin, 201));
}
const marks = await get('/marks');
for (const [i, row] of rows.entries()) {
  const courseId = courses[i % 3].id;
  if (!marks.some((m) => m.courseId === courseId && m.studentId === row.studentId)) {
    await call(
      '/marks',
      'POST',
      { studentId: row.studentId, courseId, score: row.marks },
      faculty,
      201,
    );
  }
}
await call('/marks', 'POST', { studentId: id, courseId: courses[0].id, score: 90 }, student, 403);
if (process.argv.includes('--full')) {
  const direct = await call('/students/' + id, 'GET', null, admin, 200, 'http://127.0.0.1:8081');
  assert.equal(direct.studentName, rows[0].studentName);
  for (const [port, path] of [
    [8082, '/courses'],
    [8083, '/marks'],
  ])
    await call(path, 'GET', null, admin, 200, 'http://127.0.0.1:' + port);
  let notices = [];
  for (let i = 0; i < 12; i++) {
    notices = await get('/notifications');
    if (notices.some((n) => n.studentId === tmp.studentId)) break;
    await pause(1000);
  }
  assert.ok(
    notices.some((n) => n.studentId === tmp.studentId),
    'No registration event arrived for the new student',
  );
  console.log(
    'Kafka delivery confirmed:',
    notices.find((n) => n.studentId === tmp.studentId).message,
  );
  const available = await get('/students/' + id + '/available-courses');
  console.log('Course client', available.state, available.fallback);
  assert.equal(available.fallback, false);
  assert.ok(available.courses.length >= 3);
}
console.log('PASS · all requested checks completed');
