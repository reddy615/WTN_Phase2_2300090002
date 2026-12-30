# Campus Desk project report

## Problem and scope

A college needs a consistent way to register students, maintain courses and enter marks. Separate lists can repeat roll numbers, accept invalid scores and delay notification of new registrations. Campus Desk validates data at the API, groups student records by department and lets faculty record course scores.

React is the capstone frontend. Angular is an independent implementation of the Student Management lab. The two interfaces share the API. The monolith combines student, department, course and marks modules. The distributed version allows the course application to restart without stopping registration.

![Monolith](monolith.svg)

![Services](microservices.svg)

## Design and responsibilities

| Component | Responsibility |
|---|---|
| Gateway | Routes /api/students, /api/auth and /api/departments to Student Service, /api/courses to Course Service and /api/marks and /api/notifications to Marks Service. The /api prefix is removed. |
| Eureka | Registers instances and lets the gateway and the course client look them up by name. |
| Student Service | Issues signed JWTs, validates student input, manages department membership and publishes registration events after the transaction commits. |
| Course Service | Maintains a catalogue with a unique code, title and credits. |
| Marks Service | Stores one score per student and course pair. A Kafka consumer stores registration notices keyed by student ID. |
| Resilience4J | Wraps the OpenFeign catalogue request. A fallback keeps the rest of the dashboard available during a course outage. |

## Data model

The JPA exercise has a one-to-one address, a many-to-one department and a many-to-many set of course names through student_enrolments. Those names are local enrolment snapshots. In the distributed model the independent catalogue contains its own IDs, codes and credits. No cross-schema foreign key links services. Student marks are an overall value entered in the student profile. Marks Service holds separate course-specific scores.

| Schema | Tables |
|---|---|
| studentdb | students, departments, addresses, enrolled_courses, student_enrolments |
| coursedb | courses |
| marksdb | marks, notifications |

## API examples

All paths here are relative to the gateway base. Send a bearer JWT after login. GET, POST, PUT and DELETE support the student, course and mark resources. GET by ID, PUT and DELETE append the record ID. POST creates and returns a record with status 201. DELETE returns 204. A duplicate student produces 409, a missing student 404, and invalid marks 400.

```json
{
  "studentName": "Nila Shah",
  "rollNumber": "IT-031",
  "email": "nila@example.org",
  "department": "IT",
  "gender": "Female",
  "marks": 87,
  "city": "Hyderabad",
  "courses": ["Databases", "Java"]
}
```

Use POST /students for this example. Use GET /students?department=IT&sort=marks&direction=desc&page=0&size=5 to view the highest marks in IT. The min parameter is exclusive. GET /departments/results groups students by department using JPQL.

## Roles and authentication

| Account | Rights |
|---|---|
| admin | Create, read, edit and delete all student, course and score records. Read notifications and the circuit state. |
| faculty | Read the student directory and catalogue, manage marks and read notifications and circuit state. |
| student | Read the lab directory, course catalogue and scores. Cannot modify records or see notifications. |

The token lives in frontend memory and expires in 30 minutes. Refreshing the page ends the local session. The shared Spring Security configuration checks signatures, issuer, expiry and role at each service. The lab uses one demonstration login per role. Deploying for a real college would require individual users, record-level access controls for students, encrypted transport and managed secrets.

## Failure demonstration

1. Start full mode, register a student, and get the ID. Log in as admin. Send GET /students/{id}/available-courses. Expect fallback false and CLOSED.
2. Stop only the Course Service process. Identify it using .runtime/course-service.pid and confirm its Java command before stopping it. Leave the registry and gateway running.
3. Make several identical requests. The first failed calls return a fallback. With a window of four and a minimum of two calls, a failure rate of 50% opens the circuit. Inspect GET /students/breaker.
4. Restart the service in the project folder with `node tools/restart-course.mjs`. After ten seconds the next eligible call enters HALF_OPEN. Allow discovery time to update. Two successful probe calls close the circuit. Early probes may reopen it. Compare the trace in circuit-breaker.txt.

## What to show in the demonstration

Show the problem, diagrams and SQL schema. Sign in as admin and add a fictional student. Show the generated ID and the notice on the dashboard. Demonstrate a course and a score. Compare the faculty and student accounts. Use Postman to show rejected requests, Eureka for service registration, Swagger for the API and the outage procedure for fallback. Finish with test results and your own repository URL.

## Limitations and further work

- The marks API accepts positive numeric references. It does not validate the existence of those IDs across services or cascade deletes. Use valid IDs and remove related marks first.
- Notification rows are an event history and remain after a student is deleted. The producer logs publishing failures. A durable outbox and retry policy would be needed to guarantee delivery during a broker outage.
- The lab uses a single Kafka broker, one registry and a shared local MySQL instance. These choices keep the exercise reproducible on a personal computer.
