# GenAI lab and verification notes

The following examples show where to use an assistant and how to check its suggestions. The code, explanations, examples and tests in this project were prepared with AI assistance.

## 1. Generate and run tests

Prompt — Suggest positive, boundary and negative tests for registering a student with marks from 0 to 100. Give the expected HTTP status.

| Input | Expected result | How to verify |
|---|---|---|
| Fresh email, roll number and marks of 90 | 201, generated student ID | StudentApiTest.crudAndQueries |
| Same student twice | 409 | StudentApiTest.crudAndQueries |
| Empty name, malformed email, marks 101 | 400, field errors | StudentApiTest.badData |
| Delete missing student | 404 | GET after DELETE in the Campus Postman collection checks the missing resource. A separate DELETE on that ID exercises the same exception. |
| Student account attempts a write | 403 | StudentApiTest.permissions |
| Marks 0 then 100 | Both valid | Repeat the Postman update with each boundary value. Values −1 and 101 should fail. |

See junit-results.txt and postman-campus.txt for the executed checks. The manual boundary examples are suggestions for further testing.

## 2. Diagnose a failed test

Prompt — The student was saved but MockMvc reports “No value at JSON path $.courses.length()”. What could cause this?

The field representing the many-to-many relationship was ignored during JSON serialization. Jackson also ignored the getter for the same logical property. The solution keeps the entity graph private and explicitly exposes the public list of names through a JSON property. The service loads the collection before its transaction ends. The revised test confirms that a record with two courses returns both.

Another issue occurred when Eureka advertised a network address that the local gateway could not reach. The launcher now advertises the loopback address for this single-machine setup.

## 3. Generate and verify SQL

Prompt — Find the student count and average marks in each department, returning one row per department.

```sql
SELECT d.name, COUNT(*) AS students, ROUND(AVG(s.marks),2) AS average_marks
FROM studentdb.students s JOIN studentdb.departments d ON s.department_id=d.id
GROUP BY d.name;
```

The five sample rows produce CSE 82.50, ECE 86.50 and IT 96.00. The CSE scores are 92 and 73, so (92 + 73) / 2 = 82.5. Compare mysql-output.txt with the department report in full-check.txt. They agree.

## 4. Review the service class

Prompt — Review StudentService for duplicate data, transaction boundaries, pagination and event delivery. Identify one fix and one remaining risk.

The email and roll-number checks provide a readable conflict response. Database unique constraints protect concurrent writes. Paging avoids fetching the whole roster. The student list uses batch loading for course names. Publishing occurs after the transaction commits, preventing a notice for a rolled-back insertion. A crash between commit and delivery can still lose an event. A transactional outbox is a possible extension.

## 5. Document and explain the API

Prompt — Describe the result of POST /students to a novice developer, including validation failures.

The controller validates the incoming fields and invokes StudentService. The service resolves the department and course names and saves the record. A successful response contains the generated ID and returns HTTP 201. Invalid fields return 400 and duplicate data returns 409. Compare the annotated controller, Swagger operation and Postman tests before relying on a generated explanation.
