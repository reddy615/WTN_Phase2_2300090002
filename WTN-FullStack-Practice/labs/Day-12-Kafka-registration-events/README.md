# Kafka registration events

Create a student in full mode. After commit the producer sends an ID and a name to student-events. The marks consumer saves a notification. Refresh the dashboard and compare the database row.

## Source and evidence

- [RegistrationProducer.java](../../backend/student-service/src/main/java/edu/wtn/student/RegistrationProducer.java)
- [Notifications.java](../../backend/marks-service/src/main/java/edu/wtn/marks/Notifications.java)
- [full-check.txt](../../documentation/full-check.txt)
- [02-dashboard.png](../../screenshots/02-dashboard.png)

[Run instructions](../../README.md) · [All exercises](../../START-HERE.html)
