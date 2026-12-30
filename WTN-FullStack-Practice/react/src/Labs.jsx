import React, { Component, useState, useEffect, useRef } from 'react';

export function Welcome({ student }) {
  return (
    <h2>
      Welcome, {student.studentName} · {student.department}
    </h2>
  );
}
export function StudentCard({ studentId, studentName, department, marks }) {
  return (
    <article>
      <small>
        #{studentId} / {department}
      </small>
      <h3>{studentName}</h3>
      <strong>{marks} marks</strong>
    </article>
  );
}
function withLogger(View) {
  return function Logged(props) {
    useEffect(() => {
      console.log(View.name, 'mounted');
      return () => console.log(View.name, 'unmounted');
    }, []);
    return <View {...props} />;
  };
}
const StudentList = withLogger(function StudentList({ rows }) {
  return (
    <div className="cards">
      {rows.map((s) => (
        <StudentCard key={s.studentId} {...s} />
      ))}
    </div>
  );
});
const CourseList = withLogger(function CourseList() {
  return <p>Courses · Databases, Java, Web Development</p>;
});
function RenderCount({ children }) {
  const [count, set] = useState(0);
  return children(count, () => set((x) => x + 1));
}
class Lifecycle extends Component {
  componentDidMount() {
    console.log('Class mounted');
  }
  componentDidUpdate() {
    console.log('Class updated');
  }
  componentWillUnmount() {
    console.log('Class unmounted');
  }
  render() {
    return <p>Class component · {this.props.value}</p>;
  }
}
function HookLifecycle({ value }) {
  useEffect(() => {
    console.log('Hook mounted');
    return () => console.log('Hook unmounted');
  }, []);
  useEffect(() => console.log('Current value', value), [value]);
  return <p>Hook component · {value}</p>;
}
export default function Labs() {
  const [rows, setRows] = useState([]),
    [search, setSearch] = useState(''),
    [scores, setScores] = useState('78, 94, 83');
  const ref = useRef(null);
  useEffect(() => {
    fetch('/students.json')
      .then((r) => r.json())
      .then(setRows);
    ref.current.focus();
  }, []);
  const values = scores.split(',').map(Number),
    total = values.reduce((a, b) => a + b, 0),
    avg = total / values.length;
  return (
    <>
      <h1>Practice room</h1>
      {rows[0] && <Welcome student={rows[0]} />}
      <form
        className="bar"
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(ref.current.value);
        }}
      >
        <input
          aria-label="Student search"
          ref={ref}
          placeholder="Search the five sample students"
        />
        <button>Find student</button>
      </form>
      <StudentList
        rows={rows.filter((r) => r.studentName.toLowerCase().includes(search.toLowerCase()))}
      />
      <CourseList />
      <section>
        <h2>Marks calculator</h2>
        <label>
          Comma-separated marks
          <input value={scores} onChange={(e) => setScores(e.target.value)} />
        </label>
        <p>
          {scores.split(',').every((v, i) => v.trim() && values[i] >= 0 && values[i] <= 100)
            ? 'Total ' +
              total +
              ' · Average ' +
              avg.toFixed(1) +
              ' · ' +
              (avg >= 40 ? 'Pass' : 'Fail')
            : 'Enter marks from 0 to 100.'}
        </p>
        <RenderCount>
          {(count, increment) => (
            <>
              <button onClick={increment}>Count +1</button>
              <Lifecycle value={count} />
              <HookLifecycle value={count} />
            </>
          )}
        </RenderCount>
      </section>
    </>
  );
}
