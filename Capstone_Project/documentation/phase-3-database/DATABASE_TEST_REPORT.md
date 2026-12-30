# Database Test Report

## Build verification

- Maven reactor compiled all Phase 3 entity and repository changes successfully.
- Java 21 compilation passed.
- Spring Boot 4.2.1 and MySQL Connector/J resolved.

## JUnit and Mockito

- One Mockito repository test passed.
- One environment-gated MySQL JDBC integration test passed as skipped because `DOCTORS_FARMS_MYSQL_INTEGRATION` was not enabled.

## MySQL blocker

MySQL 8.4 Community Server is installed and the `MySQL84` Windows service is running with automatic startup.

The local `mysql.exe` root account rejected both passwordless authentication and the legacy placeholder password `password` with MySQL error `1045 (28000): Access denied for user 'root'@'localhost'`.

No database-specific environment variables are configured in the current process:

- `AUTH_DB_URL` / `AUTH_DB_USERNAME` / `AUTH_DB_PASSWORD`
- `HOTEL_DB_URL` / `HOTEL_DB_USERNAME` / `HOTEL_DB_PASSWORD`
- `ROOM_DB_URL` / `ROOM_DB_USERNAME` / `ROOM_DB_PASSWORD`
- `BOOKING_DB_URL` / `BOOKING_DB_USERNAME` / `BOOKING_DB_PASSWORD`
- `PAYMENT_DB_URL` / `PAYMENT_DB_USERNAME` / `PAYMENT_DB_PASSWORD`
- `REVIEW_DB_URL` / `REVIEW_DB_USERNAME` / `REVIEW_DB_PASSWORD`
- `NOTIFICATION_DB_URL` / `NOTIFICATION_DB_USERNAME` / `NOTIFICATION_DB_PASSWORD`
- `DOCTORS_FARMS_MYSQL_INTEGRATION`

The application should not use the root account.

No actual database credentials are available in the environment. Therefore:

- Schema execution was not performed.
- Actual JPA/Hibernate context startup against MySQL was not verified.
- Repository operations against MySQL were not verified.
- Transaction rollback against MySQL was not verified.

These items are unresolved, not reported as passing.
