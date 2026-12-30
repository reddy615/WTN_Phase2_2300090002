# Existing Data Migration Mapping

## Source evidence

- Express `inquiries.json`: 81 sample/legacy records inspected only at the key level and by first record shape.
- `blocked-dates.json`: date-only list without hotel, room, or category identity.
- `payment-events.jsonl`: provider event history.
- Auxiliary Java `users`, `rooms`, `bookings`, and `inquiry` entities.

## Mapping

| Legacy source | Target |
|---|---|
| Inquiry name/email/phone | Potential Auth `users` record only after approved identity reconciliation |
| Inquiry requested stay/dates | Booking candidate, only if approved reservation status exists |
| Static `rooms.ts` room | Admin-approved hotel/category/room setup |
| Auxiliary Java Room | Room category/room candidate after hotel/category reconciliation |
| Auxiliary Java Booking | Booking candidate after user, room, and status reconciliation |
| Payment event | Payment audit/candidate after provider outcome verification |
| Payment object | Payment/invoice only after verified amount, reference, and booking |
| Blocked dates | Legacy archive only; no direct room inventory mapping |
| Inquiry | Not a confirmed booking or authenticated account |

No data was migrated or deleted. Production/customer migration requires explicit approval.
