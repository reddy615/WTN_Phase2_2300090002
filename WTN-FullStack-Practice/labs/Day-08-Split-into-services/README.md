# Split into services

Use three independent launchers and databases. Register on 8081, add a course on 8082 and record a score on 8083. The full check compares direct and gateway responses.

## Source and evidence

- [StudentApp.java](../../backend/student-service/src/main/java/edu/wtn/launcherstudent/StudentApp.java)
- [CourseApp.java](../../backend/course-service/src/main/java/edu/wtn/launchercourse/CourseApp.java)
- [MarksApp.java](../../backend/marks-service/src/main/java/edu/wtn/launchermarks/MarksApp.java)
- [check.mjs](../../tools/check.mjs)
- [full-check.txt](../../documentation/full-check.txt)

[Run instructions](../../README.md) · [All exercises](../../START-HERE.html)
