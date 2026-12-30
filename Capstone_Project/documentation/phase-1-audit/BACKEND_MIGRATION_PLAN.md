# Backend Migration Plan: Doctors Farms to Wipro Services

## Scope and separation

Doctors Farms currently has a Node/Express API with JSON persistence and a separate auxiliary `whatsapp-backend` Spring Boot monolith. Neither is the Wipro seven-service architecture. Per the previously approved reuse strategy, the separate Stayline project is the Wipro backend target; use its existing services/contracts rather than building duplicate services in Doctors Farms.

The official Wipro document was not located locally. This plan is based on the nine modules/stack in the user prompt plus the previously inspected Stayline source/API documentation. Do not infer new endpoints or request fields from legacy forms.

## Existing Doctors Farms APIs to replace on the Wipro booking path

| Existing route | Current function | Target disposition |
|---|---|---|
| `POST /api/inquiries`, `POST /api/send-mail` | Save an inquiry to JSON and send admin/customer emails. | Use actual Wipro reservation APIs only for a confirmed reservation. Keep a general inquiry/contact feature separate if still required. Do not convert an inquiry directly to a booking. |
| `GET /api/inquiries`, `GET /api/inquiries/:id` | Read inquiry records from JSON. | Use authenticated target booking history for customer/staff operations; no direct one-to-one mapping for all inquiries. |
| `GET /api/admins`, `GET /api/admin/mail-metrics` | Return configured admin addresses and inquiry email metrics. | No direct Stayline contract. Do not expose old admin data via target routes. |
| `GET /api/blocked-dates`, `PUT /api/blocked-dates` | Read/write a date-only JSON list. | Replace Wipro availability decisions with target inventory search; target has no manually blocked-date endpoint. |
| `POST /api/create-payment`, `POST /api/payment-callback`, `POST /api/payment/webhook` | Initiate legacy PhonePe and apply normalized provider events to inquiry records. | Use Stayline payment/billing contract for the capstone simulator. Do not call it live PhonePe processing or map arbitrary inquiry events to a booking. |
| `GET /api/health/mail`, `POST /api/test-email` | Check/configure/test legacy email delivery. | No equivalent target API was found. Keep separate only if email is an approved non-Wipro feature. |
| `POST /api/chat`, `POST /api/booking-inquiry`, `GET /api/faq` | FAQ/OpenAI chatbot and chatbot-generated inquiry. | Stayline has no chatbot API; preserve only as a separately configured optional feature, not as the reservation path. |
| `GET /api/debug/cors`, `GET /api/debug/config` | Expose diagnostic/configuration data. | Not a Wipro business API; do not map to the target gateway. |

The separate Java auxiliary app also exposes overlapping `/api/inquiries`, `/api/create-payment`, and WhatsApp routes. Do not treat those paths as the Stayline contract.

## Wipro service responsibility mapping

| Wipro microservice | Doctors Farms behavior/source today | Approved Stayline target integration |
|---|---|---|
| AuthService | No customer auth implementation. Admin access is a browser password/localStorage flag. | Use Stayline registration/login and its JWT token/session contract. |
| HotelService | Resort copy/assets only; no hotel entity/REST API. | Use Stayline public hotel catalog/details and ADMIN hotel management. |
| RoomService | One static room in `src/data/rooms.ts`; date-only block list; auxiliary Java Room model. | Use Stayline room-category list/search/CRUD; use server availability results rather than blocked-date client state. |
| BookingService | Node stores inquiries; separate Java `BookingService` creates a basic pending booking. Neither is the Wipro reservation service. | Use Stayline reservation, customer/staff history, cancel, check-in, and check-out contracts. |
| PaymentService | PhonePe call and callback handling in Node; separate Java payment endpoint simulates a URL. | Use Stayline simulator payment and invoice APIs; clearly identify the simulator. |
| ReviewService | No local review implementation. | Use Stayline hotel review list/create/edit/delete contracts and eligibility checks. |
| NotificationService | Inquiry emails in Node/Java and auxiliary WhatsApp/RabbitMQ notifications. | Use Stayline Kafka-driven in-app notification workflow; legacy email is not assumed to be equivalent. |

Stayline also contains a `UserService` in addition to the seven business services listed by the user. It is an existing target module, not a new service to duplicate.

## Existing target API surface

The prior integration-readiness inspection verified the following actual Stayline paths in its controllers and API documentation. The gateway base documented in that project is `http://127.0.0.1:8080`; it was not started during this Phase 1 audit.

- Auth: `POST /api/auth/register`, `POST /api/auth/login`.
- User profile: `GET /api/users/me`, `PUT /api/users/me`.
- Hotel: `GET /api/hotels`, `GET /api/hotels/{id}`, `POST /api/hotels`, `PUT /api/hotels/{id}`, `DELETE /api/hotels/{id}`.
- Rooms: `GET /api/rooms?hotelId=...`, `GET /api/rooms/search?...`, `POST /api/rooms`, `PUT /api/rooms/{id}`, `DELETE /api/rooms/{id}`.
- Booking: `POST /api/bookings`, `GET /api/bookings`, `POST /api/bookings/{id}/cancel`, `POST /api/bookings/{id}/check-in`, `POST /api/bookings/{id}/check-out`.
- Payment: `POST /api/payments`, `GET /api/payments/{bookingId}/invoice`.
- Reviews: `GET /api/reviews?hotelId=...`, `POST /api/reviews`, `PUT /api/reviews/{id}`, `DELETE /api/reviews/{id}`.
- Notifications: `GET /api/notifications`, `PUT /api/notifications/{id}/read`.

Request/response fields and role rules must come from the Stayline controllers/OpenAPI/docs, not be inferred from this route list. The earlier local report is [FINAL_WIPRO_INTEGRATION_READINESS.md](../../docs/FINAL_WIPRO_INTEGRATION_READINESS.md); Stayline's local API guide is under `D:\Users\Dell\Downloads\Stayline-Wipro\Stayline\docs\API_DOCUMENTATION.md`.

## Reusable business logic (concepts, not code contracts)

- Date selection and date-key formatting can inform the new UI, but availability and final booking totals must come from the target service.
- Existing user-facing inquiry feedback, email copy, and payment-state presentation can inform UX; their state transitions are not reservation or billing authority.
- Java auxiliary `BookingService` demonstrates basic guest-capacity and date-overlap checks; do not copy it as equivalent to Stayline's inventory/locking/idempotency behavior.
- `paymentService.js` event normalization and webhook log formats document legacy provider integrations only; they are not Stayline event DTOs.
- Static room imagery and descriptive text can seed property content after an administrator approves the actual hotel/category setup.

## What is absent versus what already exists

If Doctors Farms were the only available source, the required seven services, API gateway, service discovery, Kafka integration, security model, and full target data model would need to be implemented. **That is not the approved architecture:** the separate Stayline project already contains the target services and these responsibilities. No Wipro backend service should be recreated in this Doctors Farms repository.

No separate new API is required merely to connect the React frontend to the inspected Stayline contracts. The current legacy inquiry, mail-health, admin-list, blocked-date, and chatbot APIs have no direct target equivalent. Treat any requirement to preserve them as a separate integration decision.

## Dependencies and sequencing

1. Select the approved Stayline deployment/gateway URL and account-provisioning method.
2. Confirm Stayline's generated OpenAPI documents and request/response fields in the authorized environment.
3. Configure the React app to call that gateway and authenticate with Stayline JWT; do not point unsupported calls at the gateway.
4. Connect hotel/category catalog and availability search before exposing booking confirmation.
5. Connect authenticated reservation/history and booking lifecycle.
6. Connect the payment simulator/invoice and explicitly distinguish it from the current PhonePe integration.
7. Connect reviews and notification inbox.
8. Decide whether email, general inquiries, chatbot, blocked dates, and WhatsApp remain on a separate legacy service.
9. Only after approval, validate the UI against the actual gateway and keep Stayline source/database changes out of a frontend-only integration.

## Phase 1 migration constraints

- No backend code, dependency manifest, database, or deployment configuration was changed.
- No migration was executed and no JSON customer data was inspected.
- Actual live PhonePe, SMTP/Resend, OpenAI, WhatsApp, and Stayline runtime availability are **CANNOT VERIFY**.
- The exact official Wipro document is not available in the local repository/user-file search; acceptance detail beyond the supplied module/technology lists is **CANNOT VERIFY**.
