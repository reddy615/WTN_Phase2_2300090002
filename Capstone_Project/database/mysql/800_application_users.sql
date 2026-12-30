-- Authorized DBA procedure only.
-- This file creates dedicated least-privilege accounts and grants DML access.
-- It does not create databases, change existing database contents, or reset root.
-- Execute only after the administrator approves the application host name.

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
