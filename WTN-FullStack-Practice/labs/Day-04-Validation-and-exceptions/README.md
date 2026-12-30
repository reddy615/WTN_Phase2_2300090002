# Validation and exceptions

Send a blank name, an invalid email or marks outside 0–100. Inspect field-level errors. Try a duplicate email and a missing ID to compare 400, 409 and 404 responses.

## Source and evidence

- [StudentInput.java](../../backend/student-service/src/main/java/edu/wtn/student/StudentInput.java)
- [StudentErrors.java](../../backend/student-service/src/main/java/edu/wtn/student/StudentErrors.java)
- [Errors.java](../../backend/common/src/main/java/edu/wtn/shared/Errors.java)
- [StudentApiTest.java](../../backend/student-service/src/test/java/edu/wtn/student/StudentApiTest.java)

[Run instructions](../../README.md) · [All exercises](../../START-HERE.html)
