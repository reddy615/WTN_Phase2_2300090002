# Database Schema Design

## Auth

- `users`: login identity, password hash, profile, active flag.
- `roles`: `CUSTOMER`, `STAFF`, `ADMIN`.
- `user_roles`: many-to-many role assignment.

## Hotel

- `hotels`: resort/hotel identity and embedded address fields.

## Room

- `room_categories`: hotel-owned category, capacity, and base rate.
- `rooms`: physical room and category association.
- `room_availability`: daily available units per room.

## Booking

- `bookings`: customer/hotel/room identifiers, stay dates, guest count, amount, status, lifecycle timestamps, idempotency request key, and optimistic version.

## Payment

- `payments`: stable booking/customer identifiers, amount, status, and provider reference.
- `invoices`: billing document tied to a payment by a local foreign key.

## Review

- `reviews`: one review per booking, customer and hotel identifiers, rating, and comment.

## Notification

- `notifications`: recipient user identifier, type, message, status, and optional booking/payment reference.
