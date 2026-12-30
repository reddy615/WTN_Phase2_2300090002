# Spring Data JPA

Create studentdb, inspect the datasource settings and use the repository to save, list, find and delete. The integration test also calls the three derived finder methods. Run the verification SQL to inspect MySQL.

## Source and evidence

- [01-schema.sql](../../database/01-schema.sql)
- [application.properties](../../database/application.properties)
- [Launch.java](../../backend/common/src/main/java/edu/wtn/shared/Launch.java)
- [StudentRepository.java](../../backend/student-service/src/main/java/edu/wtn/student/StudentRepository.java)
- [StudentApiTest.java](../../backend/student-service/src/test/java/edu/wtn/student/StudentApiTest.java)
- [mysql-output.txt](../../documentation/mysql-output.txt)

[Run instructions](../../README.md) · [All exercises](../../START-HERE.html)
