# Database and Migration Analysis

## Current Doctors Farms persistence

### Node/Express system

The main Node backend does not connect to MongoDB, MySQL, or another database. No Mongoose package, model, schema, connection, or Mongo driver was found in source or package lockfiles. The README and deployment guide confirm JSON file persistence.

| File-backed data | Observed shape/behavior | Migration caution |
|---|---|---|
| `backend/inquiries.json` | Array of inquiry objects. Source writes name/email/phone, requested stay/dates, room type/prices, message, inquiry/payment/booking status, timestamps, email status, payment object, and booking/payment event arrays. The file contents were not read because it may contain customer data. | These are inquiries; do not convert every row to a confirmed reservation or authenticated account. Reconcile payment and reservation status before migration. |
| `backend/blocked-dates.json` | Date-key array, created on demand by `blockedDatesService.js`. | Dates have no hotel/room/category identity; no direct mapping to inventory reservations. |
| `backend/payment-events.jsonl` | Payment webhook/event log appended by `webhookLogger.js`. It may contain provider/transaction metadata and event payload details. | Match events to the appropriate target booking/payment attempt; do not treat unverified callback state as settled payment. |
| `src/data/rooms.ts` | One static room record and fixed rate/images in frontend source. | Static catalog content is not persisted inventory. Require an administrator-approved hotel/category mapping. |

The Node APIs use synchronous filesystem read/write for JSON stores. No relational transactions, foreign keys, or schema migration mechanism exists in the Node backend.

### Separate Spring Boot auxiliary app

`whatsapp-backend` declares MySQL Connector/J and Spring Data JPA and has H2 development properties. Its POM targets Java 25/Spring Boot 3.5.13. Its entities are not Mongo/Mongoose models and are not the approved Stayline data model.

| Java entity/table | Selected fields/relations visible in source |
|---|---|
| `User` / `users` | Generated `Long` id; unique, non-null phone number; optional name/email; created/updated timestamps. |
| `Room` / `rooms` | Generated id; name, description, capacity, nightly price, image URL, available flag. It has no Hotel foreign key/category relationship. |
| `Booking` / `bookings` | Generated id; `ManyToOne` User and Room with non-null `user_id`/`room_id`; check-in/out dates, guest count, total price, string status, timestamps. |
| `Inquiry` / `inquiries` | Generated id; unique non-null inquiry ID, name/email, phone/stay/message, status enum, timestamps. Payment is an `@ElementCollection` map in `inquiry_payments`, keyed by inquiry id. |
| `Conversation` / `conversations` | Generated id; unique phone number, conversation state enum, serialized context text, last activity. |

Repositories exist for these types, but no Hotel, RoomCategory, Payment, Review, or Notification entity was found. `DataLoader.java` seeds sample rooms and attempts to import some inquiry fields from `backend/inquiries.json`; it does not demonstrate a complete migration of every JSON field, event, or business status. The default profile configures Hibernate `ddl-auto=update`; the dev profile uses H2 `create-drop`. No versioned Java SQL migration directory was found.

## Proposed relational mapping

The official Wipro document is not available locally, so its exact approved table/column specification and constraints are **CANNOT VERIFY**. The previously approved Stayline project does have an existing schema, in `D:\Users\Dell\Downloads\Stayline-Wipro\Stayline\infrastructure\mysql\db\migration\V1__hotel_reservations.sql` and `V2__booking_requests_and_payment_attempts.sql`. The following describes that existing target schema, not a schema change or a new DDL proposal for Doctors Farms.

| Existing target table | Primary key and relationships | Constraints/indexes actually present in Stayline migration |
|---|---|---|
| `accounts` | `id` PK | Unique, non-null email; non-null name/password hash/role. |
| `hotels` | `id` PK | Unique `(name, city)`; required name/city/address/description/amenities/photo/active fields. |
| `rooms` | `id` PK; `hotel_id` FK to `hotels.id` | Unique `(hotel_id, name)`; checks positive capacity/units/rate. |
| `bookings` | `id` PK; `user_id` FK to accounts, `room_id` FK to rooms, `hotel_id` FK to hotels | Non-null stay/guest/snapshot/status/time fields; `departure > arrival`; availability/history indexes. V2 adds `request_key` and unique `(user_id, request_key)`. |
| `payments` | `id` PK; `booking_id` FK to bookings | Unique booking and reference code; amount/method/paid time; optional refund time. |
| `payment_attempts` | `id` PK; `booking_id` FK to bookings | V2 table; positive amount and outcome restricted to `DECLINED`/`CAPTURED`; booking index. |
| `reviews` | `id` PK; FKs to booking, hotel, account | Unique booking review; rating check 1–5; required comment/author/time. |
| `outbox` | `id` PK; FKs to account and booking | Message/time/sent state and pending-event index. |
| `notices` | `id` PK; FKs to account and booking | Message/time/seen state and inbox index. This is the target's inbox table name. |

The schema's field names, checks and relationship details above are grounded in the inspected Stayline V1/V2 SQL. They are not represented as official Wipro requirements if the official document states otherwise.

## Source-to-target data mapping and unresolved records

| Doctors Farms source | Candidate target treatment | Required reconciliation before any migration |
|---|---|---|
| Inquiry contact fields | No automatic `accounts` row. Target account requires authentication data; inquiry name/email/phone does not include an approved password hash or role. | Match a person only with an approved account-linking process and duplicate-email handling. |
| Inquiry dates/room/prices | Could be considered for a booking only if confirmed as a reservation and matched to a target hotel/category/account. Otherwise preserve as an inquiry/archive record outside the Wipro booking ledger. | Reconcile status, stay dates, hotel/category, currency/price, and guest identity; do not convert pending/unpaid inquiries to booked stays. |
| Inquiry payment object and event arrays | Match to `payments` or `payment_attempts` only after independently verifying provider outcome, amount, reference, and booking association. | A PhonePe callback/event log is not itself proof of a captured payment; duplicate/out-of-order events require reconciliation. |
| `payment-events.jsonl` | No blind import. Candidate audit/attempt history only after matching to a verified booking and deduplicating by provider transaction/event key. | Inspect data under approved privacy handling; preserve raw archival evidence if required. |
| `blocked-dates.json` | No direct table in target schema. Availability derives from hotel/room inventory and reservations. | A date-only entry cannot identify which hotel/category/unit it blocks; obtain explicit mapping or retain it separately as legacy data. |
| Static `rooms.ts` | Candidate admin-created target `hotels` and `rooms` records, not an automatic import. | Confirm actual property, category, capacity, unit counts, nightly rates, image mapping, and target IDs. |
| Java `users`, `rooms`, `bookings` | Potential source entities only for records known to be real and valid. | Map Java user/room IDs to target account/hotel/room IDs; Java users lack Wipro password/role attributes, Java rooms lack hotel/category links, and Java booking snapshots differ. |
| Java inquiry/conversation/payment map | Keep separate or archive unless explicit business mapping exists. | These auxiliary tables are not equivalent to target booking, payment, or review records. |

## Migration safety and constraints

- No database was read, changed, or migrated during this audit.
- No migration scripts were created.
- Avoid lossy transformations: inquiries are not bookings; phone-only WhatsApp users are not authenticated customer accounts; JSON blocked dates are not room inventory; payment event rows are not invoices.
- The Stayline target has explicit FK/check/unique constraints and stable booking snapshots. Any future data transfer must preserve those constraints and use approved ID crosswalks, status reconciliation, and backup/rollback procedures.
- The authoritative Wipro document was not located. Any extra constraints beyond those visible in the user prompt and Stayline SQL are **CANNOT VERIFY** until the official document is available.
