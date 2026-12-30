# Discovery and communication

Check the Eureka dashboard. OpenFeign resolves course-service by its registered name. Spring Cloud LoadBalancer selects an instance for the available-courses request.

## Source and evidence

- [Registry.java](../../backend/eureka-server/src/main/java/edu/wtn/infra/Registry.java)
- [CourseClient.java](../../backend/student-service/src/main/java/edu/wtn/student/CourseClient.java)
- [CourseAvailability.java](../../backend/student-service/src/main/java/edu/wtn/student/CourseAvailability.java)
- [13-eureka.png](../../screenshots/13-eureka.png)

[Run instructions](../../README.md) · [All exercises](../../START-HERE.html)
