# Functional Requirements Compliance

## Assessment method

Statuses describe source evidence in the Doctors Farms repository, including the separate `whatsapp-backend` where relevant. A similar label is not treated as functional equivalence. No servers, providers, or test suites were run; runtime operation is **CANNOT VERIFY**.

| # | Wipro module | Status | Existing implementation and source evidence | Missing for Wipro compliance / required future change |
|---:|---|---|---|---|
| 1 | Customer Registration and Login | **NOT IMPLEMENTED** | No customer registration/login page, Node auth route, account model, password store, token issue/verification, or customer session. `AdminLogin.tsx` checks a literal password in browser code; `Admin.tsx` and `Navbar.tsx` persist a boolean in `localStorage`. Java `application.properties` mentions `JWT_SECRET`, but no JWT implementation was found. | Integrate Stayline AuthService and user profile flow; use real JWT session state and backend role/ownership enforcement. Do not reuse the hardcoded admin password or localStorage boolean as authorization. |
| 2 | Hotel Registration and Management | **NOT IMPLEMENTED** | No hotel entity, catalog API, or hotel CRUD UI in the React/Express app. `Admin.tsx` manages inquiry display and blocked dates. Auxiliary Java models have no Hotel entity or hotel controller. | Use the target HotelService hotel catalog and ADMIN-authorized create/update/retire operations. Doctors Farms resort marketing content is not a registered hotel record. |
| 3 | Room Category Management | **NOT IMPLEMENTED** | `src/data/rooms.ts` defines one static Heritage Cottage; `Rooms.tsx` renders a static card. There is no category CRUD, hotel/category association, capacity/units inventory, or category API. Auxiliary `Room.java` is a simple room entity with no hotel/category link. | Connect target RoomService category management and authenticated admin operations; model capacity, units, and rates from its actual contract. |
| 4 | Room Availability Search | **PARTIALLY IMPLEMENTED** | `DateCalendarPicker.tsx`, `useBlockedDates.ts`, `blockedDatesService.js`, and Express `GET /api/blocked-dates`/`PUT /api/blocked-dates` support manually blocked calendar dates; inquiry submission checks overlap. `Rooms.tsx` has no search request and the Node backend has no hotel/room inventory search. Auxiliary `BookingService.isRoomAvailable` performs a basic date-conflict check for an internal room ID, not a public Wipro search API. | Search by target hotel/location, dates, and guest count against inventory and live reservations; render matching categories/available units and target-calculated totals. A manually blocked date list is not inventory availability. |
| 5 | Online Room Booking | **PARTIALLY IMPLEMENTED** | Contact page collects dates/guest/room data and posts an inquiry to `/api/inquiries`; chatbot posts `/api/booking-inquiry`. Node persists inquiry records and initiates PhonePe checkout. The auxiliary Java `BookingService.createBooking` saves a pending JPA booking for its separate WhatsApp API. | Implement a real target reservation from an available offer, user account, capacity/date validation, server-calculated total, confirmation/status, duplicate-request behavior, and customer booking ownership. An inquiry, email acknowledgment, or pending auxiliary booking is not a confirmed online reservation. |
| 6 | Check-in and Check-out Management | **NOT IMPLEMENTED** | Contact forms collect requested dates/times, but no staff check-in/check-out controls, booking lifecycle endpoints, or operational booking status flow was found. | Use target BookingService check-in/out endpoints and permitted staff/admin role; implement the relevant staff UI and lifecycle/error states. Collected desired dates are not operational check-in/out. |
| 7 | Payment and Billing | **PARTIALLY IMPLEMENTED** | Node `/api/create-payment` constructs a PhonePe request and invokes the configured PhonePe endpoint; callback/webhook code updates an inquiry and logs payment events. `PaymentSuccess.tsx` shows success without verifying a transaction; no invoice/billing screen/API was found. Auxiliary Java `PaymentController` explicitly constructs a simulated URL rather than making its prepared PhonePe request. | Integrate the approved target PaymentService API, payment status, billing/invoice data, and retry/decline states. The inspected Stayline target simulates payments; do not claim funds move or retain a live PhonePe label for that simulator. Actual provider success in the existing deployment is **CANNOT VERIFY**. |
| 8 | Customer Reviews | **NOT IMPLEMENTED** | No review model, route, form, rating display, or review API was found in either Doctors Farms backend. | Connect Stayline review APIs and enforce the target's booking ownership/completed-stay rules; add review entry/display UI. |
| 9 | Booking History | **PARTIALLY IMPLEMENTED** | `Admin.tsx` lists/searches inquiry JSON records and displays inquiry details. These records are unconfirmed requests, not a customer-owned reservation history. No customer trip/history page or backend endpoint scoped to customer identity exists in the Node app. | Use the target's customer-isolated booking history and staff/front-desk history; display reservation/payment/review/status data and permitted actions. Do not relabel old inquiries as booking history without reconciliation. |

### Status count

- `IMPLEMENTED`: 0
- `PARTIALLY IMPLEMENTED`: 4
- `NOT IMPLEMENTED`: 5
- `CANNOT VERIFY`: no source-backed module status was assigned this value; runtime/provider behavior, any external MongoDB, and requirements outside the user-provided list remain **CANNOT VERIFY**.

## Form and validation findings

- Contact form uses browser input types/`required` fields and client-side date/time/price logic. The backend applies a Zod inquiry schema for name/email/phone/date/room/message/amount fields and a rate limit on inquiry submission.
- Chatbot booking has manual validation in `chatService.js` and a custom React booking form. It does not create target inventory-backed reservations.
- `DateCalendarPicker` accepts selected and disabled date strings; admin mode bypasses disabled-date behavior. This is useful UI but its source of truth is a JSON blocked-date file, not hotel inventory.
- No shared form library, customer account form, category/hotel validation screen, review validation, or Wipro invoice validation was found.
- PhonePe payment form has network error alerts; the static payment-success route does not validate callback/status before displaying success.

## Existing API scope versus modules

The Node APIs cover inquiry intake/list/detail, blocked-date configuration, mail health/testing/metrics, payment initiation/callback/webhook, and chatbot interactions. There are no Node API routes for user auth, hotels, room categories, search results, authenticated bookings, check-in/out, reviews, notifications, or booking history.

The auxiliary Java app has `/api/whatsapp/book-room`, a simple persistence-level booking service, user/room repositories, inquiries, and payment routes. This is an auxiliary monolith and does not supply the missing Wipro module set.

## Wipro requirement source caveat

The local official Wipro document could not be located. The module names and comparison criteria above are the exact nine modules supplied in the user request; more detailed official acceptance rules beyond those are **CANNOT VERIFY**.
