# Database Architecture

## Topology

Phase 3 uses database-per-service isolation:

| Microservice | Database | Owned tables |
|---|---|---|
| AuthService | `doctorsfarms_auth` | `users`, `roles`, `user_roles` |
| HotelService | `doctorsfarms_hotel` | `hotels` |
| RoomService | `doctorsfarms_room` | `room_categories`, `rooms`, `room_availability` |
| BookingService | `doctorsfarms_booking` | `bookings` |
| PaymentService | `doctorsfarms_payment` | `payments`, `invoices` |
| ReviewService | `doctorsfarms_review` | `reviews` |
| NotificationService | `doctorsfarms_notification` | `notifications` |

Cross-service identifiers (`customer_id`, `hotel_id`, `room_id`, `booking_id`) are stored as stable numeric identifiers without foreign keys to another database. Cross-service validation must use REST APIs or Kafka events in later phases.

## Isolation rationale

- Independent ownership and migration boundaries.
- Separate credentials and connection pools.
- No inappropriate cross-schema foreign keys.
- Shared identifiers maintain referential intent without coupling MySQL transactions.

## Concurrency

The room and booking models support reservation validation by date range. The booking table uses an optimistic `@Version` field and a unique customer/request key. Conflict prevention and transactional locking remain business-logic implementation work for Phase 6.
