# MySQL Configuration

## Runtime requirement

- MySQL Community Server 8.4 LTS
- TCP port 3306
- UTF-8 `utf8mb4` schema character set
- InnoDB tables

## Environment variables

| Service | URL | Username | Password |
|---|---|---|---|
| Auth | `AUTH_DB_URL` | `AUTH_DB_USERNAME` | `AUTH_DB_PASSWORD` |
| Hotel | `HOTEL_DB_URL` | `HOTEL_DB_USERNAME` | `HOTEL_DB_PASSWORD` |
| Room | `ROOM_DB_URL` | `ROOM_DB_USERNAME` | `ROOM_DB_PASSWORD` |
| Booking | `BOOKING_DB_URL` | `BOOKING_DB_USERNAME` | `BOOKING_DB_PASSWORD` |
| Payment | `PAYMENT_DB_URL` | `PAYMENT_DB_USERNAME` | `PAYMENT_DB_PASSWORD` |
| Review | `REVIEW_DB_URL` | `REVIEW_DB_USERNAME` | `REVIEW_DB_PASSWORD` |
| Notification | `NOTIFICATION_DB_URL` | `NOTIFICATION_DB_USERNAME` | `NOTIFICATION_DB_PASSWORD` |

Example URL form:

```text
jdbc:mysql://localhost:3306/doctorsfarms_booking?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
```

No database password is committed.

## Secure application-user setup

Create separate application accounts with an administrator-approved MySQL 8.4 session. Never use the `root` account for application connections. Do not run these commands until an authorized database administrator has provided credentials and approved the setup.

The database names must remain:

| Service | Database | Application username |
|---|---|---|
| Auth | `doctorsfarms_auth` | `doctorsfarms_auth_app` |
| Hotel | `doctorsfarms_hotel` | `doctorsfarms_hotel_app` |
| Room | `doctorsfarms_room` | `doctorsfarms_room_app` |
| Booking | `doctorsfarms_booking` | `doctorsfarms_booking_app` |
| Payment | `doctorsfarms_payment` | `doctorsfarms_payment_app` |
| Review | `doctorsfarms_review` | `doctorsfarms_review_app` |
| Notification | `doctorsfarms_notification` | `doctorsfarms_notification_app` |

The host name below is `localhost`. Replace it only with the approved application connection host for a deployed service. Do not initially use `%`.

```sql
CREATE USER IF NOT EXISTS 'doctorsfarms_auth_app'@'localhost'
  IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON doctorsfarms_auth.*
  TO 'doctorsfarms_auth_app'@'localhost';

CREATE USER IF NOT EXISTS 'doctorsfarms_hotel_app'@'localhost'
  IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON doctorsfarms_hotel.*
  TO 'doctorsfarms_hotel_app'@'localhost';

CREATE USER IF NOT EXISTS 'doctorsfarms_room_app'@'localhost'
  IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON doctorsfarms_room.*
  TO 'doctorsfarms_room_app'@'localhost';

CREATE USER IF NOT EXISTS 'doctorsfarms_booking_app'@'localhost'
  IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON doctorsfarms_booking.*
  TO 'doctorsfarms_booking_app'@'localhost';

CREATE USER IF NOT EXISTS 'doctorsfarms_payment_app'@'localhost'
  IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON doctorsfarms_payment.*
  TO 'doctorsfarms_payment_app'@'localhost';

CREATE USER IF NOT EXISTS 'doctorsfarms_review_app'@'localhost'
  IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON doctorsfarms_review.*
  TO 'doctorsfarms_review_app'@'localhost';

CREATE USER IF NOT EXISTS 'doctorsfarms_notification_app'@'localhost'
  IDENTIFIED BY RANDOM PASSWORD;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON doctorsfarms_notification.*
  TO 'doctorsfarms_notification_app'@'localhost';
```

MySQL 8.4 displays the generated password for each `CREATE USER` result. The administrator must:

1. Use the password result for the matching application username.
2. Put it only in the deployment secret store or process environment.
3. Set the matching `*_DB_PASSWORD` variable.
4. Keep `*_DB_USERNAME` equal to the matching database username.
5. Keep `*_DB_URL` pointed to the matching database.
6. Set `DOCTORS_FARMS_MYSQL_INTEGRATION=true` only when integration testing is authorized.

Do not place generated passwords in source files, SQL scripts, documentation, logs, or `.env` files committed to Git.

The runtime users receive only `SELECT`, `INSERT`, `UPDATE`, and `DELETE` on their own database. They do not receive `CREATE`, `ALTER`, `DROP`, `GRANT OPTION`, or access to another service database.

Schema scripts are executed separately by an authorized administrator when schema initialization is approved. Normal runtime Hibernate uses `ddl-auto=validate`, so runtime DDL privilege is not required.

## SQL validation record

The application-user SQL was inspected statically and contains no review-service username typo. Both the review `CREATE USER` and `GRANT` statements use exactly `'doctorsfarms_review_app'@'localhost'`.

All seven mappings were verified:

| Application user | Database | Granted privileges |
|---|---|---|
| `doctorsfarms_auth_app` | `doctorsfarms_auth` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `doctorsfarms_hotel_app` | `doctorsfarms_hotel` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `doctorsfarms_room_app` | `doctorsfarms_room` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `doctorsfarms_booking_app` | `doctorsfarms_booking` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `doctorsfarms_payment_app` | `doctorsfarms_payment` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `doctorsfarms_review_app` | `doctorsfarms_review` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `doctorsfarms_notification_app` | `doctorsfarms_notification` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |

No global privilege or cross-service database grant is present.
