# JPA and Hibernate Configuration

Each persistent microservice uses Spring Data JPA, Jakarta Persistence, Hibernate, and MySQL Connector/J.

Common settings:

- `spring.jpa.open-in-view=false`
- `spring.jpa.hibernate.ddl-auto=validate`
- `spring.jpa.properties.hibernate.jdbc.time_zone=UTC`
- Hikari maximum-pool and minimum-idle settings are environment configurable.
- `LocalDateTime` and `LocalDate` are used for timestamps and stay dates.
- Generated primary keys use `IDENTITY`.
- Repository interfaces are Spring Data `JpaRepository` implementations.
- Bookings use `@Version` for optimistic concurrency.

Hibernate is configured to validate rather than create or update the schema. SQL scripts are the reproducible schema source.
