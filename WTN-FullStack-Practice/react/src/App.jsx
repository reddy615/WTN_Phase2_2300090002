import React, { useContext, createContext, useEffect, useState } from 'react';
import {
  Routes,
  Route,
  NavLink,
  Link,
  Navigate,
  Outlet,
  useParams,
  useNavigate,
} from 'react-router-dom';
import Labs from './Labs';
import { request } from './api';
const Auth = createContext(null);
function Header() {
  return (
    <header>
      <b className="logo">C</b>Campus Desk
    </header>
  );
}
function Footer() {
  return <footer>Student Management System · WTN</footer>;
}
function Login() {
  const { setUser } = useContext(Auth);
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setUser(
        await request('/auth/login', null, 'POST', Object.fromEntries(new FormData(e.target))),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login">
      <section>
        <Header />
        <h1>Sign in</h1>
        <p>Access your campus workspace.</p>
        <form onSubmit={submit}>
          <label>
            Username
            <input
              name="username"
              required
              autoComplete="username"
              placeholder="admin, faculty or student"
            />
          </label>
          <label>
            Password
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          {error && <p role="alert">{error}</p>}
        </form>
        <Link to="/practice">Open the React practice room</Link>
      </section>
    </div>
  );
}
function Layout() {
  const { user, setUser } = useContext(Auth);
  if (!user) return <Login />;
  const links = [
    ['/', 'Dashboard'],
    ['/students', 'Students'],
    ['/courses', 'Courses'],
    ['/marks', 'Marks'],
    ['/practice', 'Practice room'],
    ['/about', 'About'],
  ];
  return (
    <div className="shell">
      <aside>
        <Header />
        <nav>
          {links.map(([url, name]) => (
            <NavLink end={url === '/'} key={url} to={url}>
              {name}
            </NavLink>
          ))}
        </nav>
        <div className="account">
          <small>Signed in as {user.role}</small>
          <button className="ghost" onClick={() => setUser(null)}>
            Sign out
          </button>
        </div>
      </aside>
      <main>
        <Outlet />
        <Footer />
      </main>
    </div>
  );
}
function useData(path) {
  const { user } = useContext(Auth);
  const [data, set] = useState(null),
    [error, fail] = useState(''),
    [version, refresh] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    fail('');
    request(path, user.token, 'GET', null, controller.signal)
      .then(set)
      .catch((e) => {
        if (e.name !== 'AbortError') fail(e.message);
      });
    return () => controller.abort();
  }, [path, user.token, version]);
  return [
    data,
    () => refresh((n) => n + 1),
    error ? <p role="alert">{error}</p> : path && !data ? <p>Loading…</p> : null,
  ];
}
function Dashboard() {
  const { user } = useContext(Auth);
  const [students, , s] = useData('/students?size=5&direction=desc'),
    [courses, , c] = useData('/courses'),
    [marks, , m] = useData('/marks');
  const [notes, refresh, n] = useData(user.role === 'STUDENT' ? null : '/notifications');
  return (
    <>
      <small>Overview</small>
      <h1>Student dashboard</h1>
      <div className="cards">
        {[
          ['Registered students', students?.totalElements, '/students'],
          ['Courses', courses?.length, '/courses'],
          ['Marks recorded', marks?.length, '/marks'],
        ].map(([label, value, to]) => (
          <Link className="stat" key={to} to={to}>
            {label}
            <strong>{value ?? '…'}</strong>
          </Link>
        ))}
      </div>
      {s || c || m}
      <section>
        <div className="bar">
          <h2>Recent registrations</h2>
          <Link to="/students">All students →</Link>
        </div>
        {students?.content.map((row) => (
          <div className="line" key={row.studentId}>
            <Link to={'/students/' + row.studentId}>{row.studentName}</Link>
            <span>{row.department}</span>
            <b>{row.marks} / 100</b>
          </div>
        ))}
        {students?.totalElements === 0 && <p>Register your first student on the Students page.</p>}
      </section>
      {user.role !== 'STUDENT' && (
        <section>
          <div className="bar">
            <h2>Notifications</h2>
            <button className="ghost" onClick={refresh}>
              Refresh
            </button>
          </div>
          {n}
          {notes
            ?.slice(-3)
            .reverse()
            .map((note) => (
              <p key={note.studentId}>{note.message}</p>
            ))}
          {notes?.length === 0 && <p>No registration events yet.</p>}
        </section>
      )}
    </>
  );
}

const settings = {
  students: {
    title: 'Students',
    id: 'studentId',
    singular: 'student',
    fields: [
      ['studentName', 'Student name'],
      ['rollNumber', 'Roll number', 'text', '[A-Za-z0-9\\-]{2,20}'],
      ['email', 'Email', 'email'],
      ['department', 'Department'],
      ['gender', 'Gender', 'select'],
      ['marks', 'Marks', 'number', 0, 100],
    ],
  },
  courses: {
    title: 'Courses',
    id: 'id',
    singular: 'course',
    fields: [
      ['code', 'Course code'],
      ['title', 'Course title'],
      ['credits', 'Credits', 'number', 1, 10],
    ],
  },
  marks: {
    title: 'Marks',
    id: 'id',
    singular: 'mark',
    fields: [
      ['studentId', 'Student ID', 'number', 1],
      ['courseId', 'Course ID', 'number', 1],
      ['score', 'Score', 'number', 0, 100],
    ],
  },
};
export function RegistrationForm({ config, row, cancel, save }) {
  const [form, set] = useState({ ...row }),
    [error, fail] = useState(''),
    [busy, lock] = useState(false);
  async function submit(e) {
    e.preventDefault();
    lock(true);
    const record = Object.fromEntries(
      config.fields.map(([key, , type]) => [
        key,
        type === 'number' ? Number(form[key]) : form[key].trim(),
      ]),
    );
    if (config.id === 'studentId') {
      record.city = row.address?.city || null;
      record.courses = row.courses || [];
    }
    try {
      await save(record);
    } catch (e) {
      fail(e.message);
    } finally {
      lock(false);
    }
  }
  return (
    <section>
      <h2>
        {row[config.id] ? 'Edit' : 'Add'} {config.singular}
      </h2>
      <form onSubmit={submit}>
        <div className="fields">
          {config.fields.map(([key, label, type = 'text', min, max]) => {
            const props = {
              value: form[key] ?? '',
              name: key,
              required: true,
              onChange: (e) => set({ ...form, [key]: e.target.value }),
            };
            return (
              <label key={key}>
                {label}
                {type === 'select' ? (
                  <select {...props}>
                    <option value="">Select</option>
                    {['Female', 'Male', 'Non-binary', 'Prefer not to say'].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...props}
                    type={type}
                    pattern={type === 'text' ? min : undefined}
                    min={type === 'number' ? min : undefined}
                    max={max}
                  />
                )}
              </label>
            );
          })}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button disabled={busy}>Save {config.singular}</button>
          <button type="button" className="ghost" onClick={cancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
function Records({ kind }) {
  const cfg = settings[kind],
    { user } = useContext(Auth);
  const [edit, setEdit] = useState(null),
    [query, search] = useState(''),
    [page, go] = useState(0),
    [status, tell] = useState('');
  const students = kind === 'students',
    writable = user.role === 'ADMIN' || (user.role === 'FACULTY' && kind === 'marks');
  const [data, refresh, problem] = useData(
    '/' + kind + (students ? '?size=8&page=' + page + '&q=' + encodeURIComponent(query) : ''),
  );
  const rows = students ? data?.content : data;
  async function save(record) {
    const id = edit[cfg.id],
      result = await request(
        '/' + kind + (id ? '/' + id : ''),
        user.token,
        id ? 'PUT' : 'POST',
        record,
      );
    setEdit(null);
    tell(
      'Saved ' +
        (result.studentName || result.title || 'score ' + result.score) +
        ' · ID ' +
        result[cfg.id],
    );
    refresh();
  }
  async function remove(id) {
    if (!confirm('Delete this ' + cfg.singular + '?')) return;
    try {
      await request('/' + kind + '/' + id, user.token, 'DELETE');
      tell('Deleted record ' + id);
      if (rows.length === 1 && page) go(page - 1);
      else refresh();
    } catch (e) {
      tell(e.message);
    }
  }
  return (
    <>
      <small>Academic records</small>
      <div className="bar">
        <h1>{cfg.title}</h1>
        {writable && (
          <button
            onClick={() => {
              setEdit({});
              tell('');
            }}
          >
            + Add {cfg.singular}
          </button>
        )}
      </div>
      {edit && (
        <RegistrationForm
          config={cfg}
          key={edit[cfg.id] || 'add'}
          row={edit}
          save={save}
          cancel={() => setEdit(null)}
        />
      )}
      {status && <p role="status">{status}</p>}
      <section>
        {students && (
          <input
            className="search"
            aria-label="Search students"
            placeholder="Search by student name"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
          />
        )}
        {problem || (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  {cfg.fields.map(([key, label]) => (
                    <th key={key}>{label}</th>
                  ))}
                  {writable && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {rows?.map((r) => (
                  <tr key={r[cfg.id]}>
                    <td>{r[cfg.id]}</td>
                    {cfg.fields.map(([key]) => (
                      <td key={key}>
                        {key === 'studentName' ? (
                          <Link to={'/students/' + r.studentId}>{r[key]}</Link>
                        ) : (
                          (r[key] ?? '—')
                        )}
                      </td>
                    ))}
                    {writable && (
                      <td>
                        <button className="link" onClick={() => setEdit(r)}>
                          Edit
                        </button>{' '}
                        <button className="link danger" onClick={() => remove(r[cfg.id])}>
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows?.length && <p>No records found.</p>}
          </div>
        )}
        {students && data?.totalPages > 1 && (
          <div className="bar">
            <button disabled={page === 0} onClick={() => go(page - 1)}>
              Previous
            </button>{' '}
            Page {page + 1} of {data.totalPages}{' '}
            <button disabled={data.last} onClick={() => go(page + 1)}>
              Next
            </button>
          </div>
        )}
      </section>
    </>
  );
}
function StudentDetails() {
  const { id } = useParams(),
    [row, , error] = useData('/students/' + id);
  return (
    error || (
      <section>
        <Link to="/students">← All students</Link>
        <h1>{row.studentName}</h1>
        {settings.students.fields.map(([key, label]) => (
          <div className="line" key={key}>
            <b>{label}</b>
            {row[key] || String(row[key] ?? '—')}
          </div>
        ))}
        <p>City · {row.address?.city ?? '—'}</p>
        <p>Enrolled in · {row.courses?.join(', ') || '—'}</p>
      </section>
    )
  );
}
export default function App() {
  const [user, setUser] = useState(null);
  return (
    <Auth.Provider value={{ user, setUser }}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          {Object.keys(settings).map((k) => (
            <Route key={k} path={k} element={<Records key={k} kind={k} />} />
          ))}
          <Route path="students/:id" element={<StudentDetails />} />
          <Route
            path="about"
            element={
              <section>
                <h1>About Campus Desk</h1>
                <p>
                  A student registration, course and marks management lab using React and Spring
                  Boot.
                </p>
              </section>
            }
          />
        </Route>
        <Route
          path="/practice"
          element={
            <main>
              <Link to="/">← Campus Desk</Link>
              <Labs />
            </main>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Auth.Provider>
  );
}
