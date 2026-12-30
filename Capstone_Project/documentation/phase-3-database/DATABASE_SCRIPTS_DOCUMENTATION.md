# Database Scripts

Scripts are in [database/mysql](<../../database/mysql/>).

- `000_create_databases.sql`: creates the seven service databases only if absent.
- `100_auth_schema.sql`: Auth database tables and role reference data.
- `200_hotel_schema.sql`: Hotel table.
- `300_room_schema.sql`: Room category, room, and availability tables.
- `400_booking_schema.sql`: Booking table and constraints.
- `500_payment_schema.sql`: Payment and invoice tables.
- `600_review_schema.sql`: Review table.
- `700_notification_schema.sql`: Notification table.
- `800_application_users.sql`: Authorized DBA-only setup for seven least-privilege application accounts. It does not contain passwords and does not change table data or existing databases.

These scripts use `CREATE DATABASE IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, and `INSERT IGNORE` for reference roles. They do not drop databases or tables and do not insert customer, booking, payment, review, or notification records.

## Validation and execution order

The scripts are ordered for a future authorized setup:

1. `000_create_databases.sql` - creates the seven databases only when absent.
2. `100_auth_schema.sql` through `700_notification_schema.sql` - create each service's tables.
3. `800_application_users.sql` - creates dedicated application accounts and matching database-level DML grants.

Static inspection found no destructive operation such as `DROP DATABASE`, `DROP TABLE`, `TRUNCATE`, or `DELETE`. Existing databases and records are not targeted for deletion or overwrite.

The database mappings in `800_application_users.sql` match `000_create_databases.sql` exactly:

- `doctorsfarms_auth_app` -> `doctorsfarms_auth`
- `doctorsfarms_hotel_app` -> `doctorsfarms_hotel`
- `doctorsfarms_room_app` -> `doctorsfarms_room`
- `doctorsfarms_booking_app` -> `doctorsfarms_booking`
- `doctorsfarms_payment_app` -> `doctorsfarms_payment`
- `doctorsfarms_review_app` -> `doctorsfarms_review`
- `doctorsfarms_notification_app` -> `doctorsfarms_notification`

No SQL has been executed.
