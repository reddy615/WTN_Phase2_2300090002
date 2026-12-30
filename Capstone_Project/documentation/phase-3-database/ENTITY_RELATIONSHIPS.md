# Entity Relationships

```mermaid
erDiagram
    AUTH_USERS ||--o{ AUTH_USER_ROLES : has
    AUTH_ROLES ||--o{ AUTH_USER_ROLES : assigned
    HOTEL_HOTELS ||--o{ ROOM_CATEGORIES : contains
    ROOM_CATEGORIES ||--o{ ROOM_ROOMS : has
    ROOM_ROOMS ||--o{ ROOM_AVAILABILITY : has
    AUTH_USERS o|--o{ BOOKING_BOOKINGS : identifies
    ROOM_ROOMS o|--o{ BOOKING_BOOKINGS : references
    HOTEL_HOTELS o|--o{ BOOKING_BOOKINGS : references
    BOOKING_BOOKINGS o|--o| PAYMENT_PAYMENTS : has
    PAYMENT_PAYMENTS ||--o| PAYMENT_INVOICES : generates
    BOOKING_BOOKINGS o|--o| REVIEW_REVIEWS : reviewed_by
    AUTH_USERS o|--o{ REVIEW_REVIEWS : writes
    AUTH_USERS o|--o{ NOTIFICATION_NOTIFICATIONS : receives
```

Solid local relationships are implemented with JPA or SQL foreign keys. Cross-database relationships are intentionally represented by stable identifiers only.
