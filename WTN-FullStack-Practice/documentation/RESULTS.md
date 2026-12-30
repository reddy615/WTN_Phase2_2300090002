# Verification record

| Check | Result | Evidence |
|---|---|---|
| Maven package | All eight modules and the parent built | junit-results.txt |
| JUnit and Mockito | Six service tests passed | junit-results.txt |
| MockMvc | Three integration tests passed | junit-results.txt |
| Standalone REST | Five Postman requests passed | postman-basics.txt |
| Campus collection | Twenty-nine requests passed, including three logins and expected errors | postman-campus.txt |
| H2 monolith | CRUD, sorting, permissions and sample data passed | mono-check.txt |
| Full application | Direct ports, gateway, Kafka delivery, Feign and role checks passed | full-check.txt and launcher-check.txt |
| MySQL 8.4 | Three schemas created. Department averages agree with JPQL. | mysql-output.txt |
| Kafka 3.9 | Student registration reached the marks consumer | full-check.txt |
| Resilience4J | Fallback, OPEN, HALF_OPEN and successful return to CLOSED observed | circuit-breaker.txt |
| TypeScript | Program compiled and average checks passed | typescript-output.txt |
| React and Angular | Production builds completed. Browser tests exercised registration, edits and deletion. | ui-checks.txt and screenshots |
| Walkthrough | Captured from the running application using fictional records | Campus-Desk-Demo.mp4 |

The local test environment used Java 21, Maven 3.9.9 and Node 24 on Linux. MySQL and Kafka ran directly on the same host as the services. The Compose file and Windows shortcut are supplied for convenience and were not run in this environment. The browser checks used headless Chromium. Postman collections were executed with Newman. Output files are snapshots from individual runs; auto-generated IDs and notification history will vary.
