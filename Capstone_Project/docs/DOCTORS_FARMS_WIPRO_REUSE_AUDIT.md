# Doctors Farms to Wipro — Initial Reuse Audit

**Scope:** Read-only inspection of the currently opened Doctors Farms Resort repository, compared with the nine Wipro modules and required architecture/technology stack supplied in the request.

**Boundary:** No application source, data, dependency, database, or environment file was changed or inspected for secret values. This report is the only requested deliverable. This is an initial architecture and reuse assessment, not an implementation or a security certification.

## Executive assessment

The repository is a React website and booking-inquiry prototype, with two distinct backend implementations:

1. A Node.js/Express backend that the current React app calls. It stores inquiries and blocked dates in local JSON files, and contains inquiry email, chatbot, and PhonePe/payment-webhook code.
2. A separate Spring Boot application under `whatsapp-backend/`, aimed at legacy inquiry/payment/WhatsApp operations. It has JPA entities and repositories for a small domain subset, plus WhatsApp/RabbitMQ integration. It is not divided into the required microservices and is not the backend currently wired into the React app.

**Most reusable:** the resort-branded React presentation, responsive layouts, room/gallery content and assets, date-picker interactions, inquiry/booking form ideas, and notification/payment user-flow concepts.

**Not compliant as-is:** neither existing backend implements the required Wipro service architecture. The React app does not have customer accounts, hotel or room-category administration, customer-facing room availability search, operational check-in/check-out, reviews, or customer booking history. The Java module is configured for Java 25 and Spring Boot 3.5.13, not the requested Java 21 baseline; it uses RabbitMQ rather than Kafka and contains no API gateway or service discovery. A MySQL 8.4 connector is declared, but the supplied Java Compose file starts MySQL 8.0.

The existing project can be a strong **frontend/design foundation**, but Wipro-compliant domain services, security, persistence/API contracts, and several user workflows must be built or substantially adapted after approval.

## 1. Existing project architecture

| Area | Inspected implementation |
|---|---|
| Frontend | React 19.2.x, TypeScript 5.9.x, Vite 8.x, React Router 7.13.x. Versions are declared as semver ranges in `package.json`; these are not independently certified runtime versions. The app is authored in `.tsx` and `.ts`, rather than plain React JavaScript. |
| UI styling | Tailwind CSS is declared at 3.4.x, with a custom green/earth brand palette, plus regular CSS for the chatbot and promotional overlay. `tailwind.config.js` and `.cjs` both exist; PostCSS explicitly loads the CommonJS config. The dependency list also includes `@tailwindcss/cli` 4.x, so the Tailwind toolchain has a major-version mix worth reconciling during implementation. |
| Current API | React calls relative or configured API URLs through `src/config/api.ts`. In the root development/build setup, npm scripts start the Express server, which also hosts Vite middleware in development and the built frontend in production. |
| Backend A | Node.js 20+ and Express 4.18.x in `backend/`; CORS, Helmet, express-rate-limit, Zod, Axios, Nodemailer, Resend, and filesystem JSON persistence. |
| Backend B | Java Spring Boot 3.5.13 application in `whatsapp-backend/`; Java version property is 25. Uses Spring MVC, Spring Data JPA, Spring Security dependency, MySQL connector, H2, Redis and AMQP/RabbitMQ dependencies. Its controllers include inquiry/payment/WhatsApp operations. |
| Runtime relationship | The React source calls the Express API paths. The Java backend is a separate application with overlapping inquiry/payment endpoint names, but no evidence that the current React app calls it. The Java WhatsApp webhook and APIs are for the separate WhatsApp integration. |
| Persistence | Express stores inquiry records in `backend/inquiries.json`, blocked dates in a JSON file managed by its service, and payment events in JSON Lines. The Java app uses JPA entities/repositories; default properties select a MySQL JDBC driver and the dev profile selects H2. A startup loader seeds sample rooms and can migrate inquiry records from the Node JSON store. |

### Technology comparison

| Wipro requirement | Existing state |
|---|---|
| React JS | React is present. The app is TypeScript/TSX; convert to JavaScript only if “React JS” is meant as a literal source-language requirement. |
| Java 21 | Not met by the Spring module: `pom.xml` sets Java 25. |
| Spring Boot microservices | Spring Boot exists, but as one application/package, not the required independently defined business microservices. |
| Spring Security | Starter dependency exists in the Java POM. No `SecurityFilterChain`, JWT filter, `UserDetailsService`, route authorization, or RBAC configuration was found in the Java source. |
| JWT and RBAC | Not implemented in the inspected app. A `jwt.secret` configuration key exists, but no corresponding JWT/RBAC implementation was found. |
| MySQL 8.4 | Connector 8.4.0 is declared; Java default configuration is MySQL-oriented. The Java Compose file specifies MySQL 8.0, not 8.4. No production MySQL server was verified. |
| Spring Data JPA / Hibernate | Present in the Java module through Spring Data JPA and its ORM stack. Some JPA entities and repositories exist, but the domain is incomplete for Wipro. |
| Apache Kafka 4.4.0 | Not present. The Java app uses Spring AMQP/RabbitMQ for WhatsApp message processing; its Compose file supplies RabbitMQ. |
| REST APIs | Present in both backend codebases, with different sets of routes and overlapping path names. |
| Swagger / OpenAPI | No dependency or OpenAPI configuration was found. |
| JUnit / Mockito | Spring Boot test dependency is declared, but no project test source tree was found in the inspected file listing. No test suite was run for this inspection. |
| API Gateway / Service Discovery | No gateway or service-discovery component/configuration was found. |

## 2. Application folder structure

This tree describes project-owned source/configuration and content. Generated build output, installed dependencies, local virtual environments, JVM crash/replay logs, and local secret-bearing environment files are intentionally not expanded.

```text
Doctors Farms Resort/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── style.css
│   ├── config/
│   │   └── api.ts
│   ├── data/
│   │   └── rooms.ts
│   ├── hooks/
│   │   └── useBlockedDates.ts
│   ├── utils/
│   │   └── dateHelpers.ts
│   ├── components/
│   │   ├── AdminLogin.tsx
│   │   ├── DateCalendarPicker.tsx
│   │   ├── Footer.tsx
│   │   ├── ImageLightbox.tsx
│   │   ├── Navbar.tsx
│   │   ├── PromotionalPopup.tsx
│   │   ├── WhatsAppButton.tsx
│   │   └── ChatBot/
│   │       ├── BookingForm.tsx
│   │       ├── ChatBot.css
│   │       ├── ChatBotWidget.tsx
│   │       ├── MessageBubble.tsx
│   │       ├── QuickActions.tsx
│   │       ├── TypingIndicator.tsx
│   │       └── index.ts
│   └── pages/
│       ├── About.tsx
│       ├── Activities.tsx
│       ├── Admin.tsx
│       ├── Contact.tsx
│       ├── Dining.tsx
│       ├── Gallery.tsx
│       ├── Home.tsx
│       ├── PaymentSuccess.tsx
│       ├── PrivacyPolicy.tsx
│       ├── Rooms.tsx
│       └── TermsConditions.tsx
├── public/
│   ├── images/
│   │   └── vision-venture-function-hall.png
│   ├── favicon.svg
│   ├── icons.svg
│   ├── hero.png
│   ├── logo.png
│   ├── phonepe-qr.png
│   ├── heritage-cottage*.jpeg
│   ├── gallery-*.jpg / *.jpeg
│   └── gallery-photo.jpg, pool-photo.jpg, vision-venture-function-hall.png
├── backend/
│   ├── routes/
│   │   ├── chatRoutes.js
│   │   └── paymentWebhook.js
│   ├── services/
│   │   ├── blockedDatesService.js
│   │   ├── chatService.js
│   │   ├── emailConfirmationService.js
│   │   ├── emailService.js
│   │   ├── paymentService.js
│   │   └── webhookLogger.js
│   ├── server.js
│   ├── package.json / package-lock.json
│   └── inquiries.json (runtime inquiry store; contents not inspected)
├── whatsapp-backend/
│   ├── src/main/java/com/doctorsfarms/whatsappbackend/
│   │   ├── WhatsappBackendApplication.java
│   │   ├── DataLoader.java
│   │   ├── config/ (AppConfig, RabbitMQConfig)
│   │   ├── controller/ (Admin, Email, Health, Inquiry, Payment,
│   │   │              WhatsApp API and webhook controllers)
│   │   ├── model/ (Booking, Conversation, Inquiry, Room, User)
│   │   ├── repository/ (Booking, Conversation, Inquiry, Room, User)
│   │   └── service/ (Booking, Conversation, Email, Inquiry,
│   │                  MessageConsumer, WhatsApp)
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── application-dev.properties
│   ├── .mvn/, mvnw, mvnw.cmd
│   ├── docker-compose.yml
│   ├── pom.xml
│   └── README.md
├── scripts/ (three favicon-generation scripts)
├── package.json / package-lock.json
├── index.html, vite.config.ts, tsconfig.json
├── tailwind.config.js, tailwind.config.cjs, postcss.config.js
├── Dockerfile, Dockerfile.frontend, Dockerfile.backend
├── docker-compose.yml, nginx.conf, nixpacks.toml
├── railway.json, vercel.json
├── .env.example, .env.production, .env.local
├── backend/.env.example (and a local backend environment file)
└── root project guides and operational notes (README, deployment,
    email/chatbot setup, debug and change-summary documents)
```

Other repository metadata directories include `.github/` and `.vscode/`. The repository also contains generated `dist/`, `node_modules/`, `backend/node_modules/`, `whatsapp-backend/target/`, and `.venv/` directories; these are not source architecture and should not be migrated as application code.

## 3. Existing pages, routes, and reusable frontend

### Browser routes

Routes are declared in `src/App.tsx` using React Router:

| Path | Page | Current purpose |
|---|---|---|
| `/` | Home | Resort overview, wellness content, links to rooms/contact. |
| `/rooms` | Rooms | Static room card(s), pricing/features, image gallery. |
| `/about` | About | Resort and stay information. |
| `/activities` | Activities | Activities and wellness packages. |
| `/dining` | Dining | Dining information. |
| `/gallery` | Gallery | Static resort photo gallery/lightbox. |
| `/contact` | Contact | Contact details and inquiry/booking/payment UI. |
| `/admin` | Admin | Inquiry list, blocked-date editor, admin contact list. |
| `/payment-success` | PaymentSuccess | Static success message; it does not itself verify payment. |
| `/privacy-policy` | PrivacyPolicy | Static policy page. |
| `/terms-conditions` | TermsConditions | Static terms page. |

No customer login, registration, booking-history, reviews, hotel-management, room-management, check-in, or check-out browser route exists.

### Reusable frontend components and shared modules

| Component/module | Reuse potential |
|---|---|
| `Navbar`, `Footer` | Shared site shell and navigation; labels/links can be adapted to a hotel-management product. |
| `DateCalendarPicker`, `src/utils/dateHelpers.ts` | Calendar grid, single/multi-date selection, minimum date, blocked-date display and date-key helpers. Adapt disabled/availability states to server-authoritative room inventory. |
| `ImageLightbox` | Reusable room/property photo viewer with keyboard, zoom, drag and touch interactions. |
| `PromotionalPopup` | Reusable promotion/announcement modal pattern. |
| `WhatsAppButton` | Existing guest support link; may be retained if the Wipro product keeps WhatsApp support. |
| `ChatBotWidget` and `ChatBot/` components | Chat UI, quick actions, message bubbles, typing indicator, assisted/manual booking form, local chat-history behavior. Repoint or retire its Doctors Farms-specific content and API protocol. |
| `AdminLogin` | A visual login-form shell only; its current local-only password check is not a reusable authentication implementation. Replace its authentication contract. |
| `src/config/api.ts` | API base URL and fetch/error wrapper pattern; update endpoint contracts, authorization headers, and error mapping for the new gateway. |
| `src/data/rooms.ts` | Static display data and INR formatter; useful for content reference, but room data must be fetched from the Room/Hotel APIs rather than treated as inventory. |

### CSS, responsiveness, and static assets

- Most layouts use Tailwind utility classes and responsive breakpoints (`sm`, `md`, `lg`), including mobile navigation, responsive room/gallery grids, and mobile booking presentation.
- `src/style.css` provides base Tailwind directives, typography/body styling, popup animation, focus treatment, and reduced-motion behavior. `src/components/ChatBot/ChatBot.css` contains custom chatbot layout and a mobile viewport media query.
- `public/` provides the resort logo/icon assets, hero image, Heritage Cottage imagery, gallery/pool photos, PhonePe QR image and function-hall promotion. These static brand/property assets can be retained subject to Wipro branding/content decisions.
- The project README mentions a homepage background video, but no public video asset appeared in the inspected project file listing.

## 4. Existing functionality and integration inventory

### Booking and availability

- The public Rooms page displays **one hard-coded room**, `Heritage Cottage`, with a static rate, feature list and photos. The room is selected from `src/data/rooms.ts`; there is no hotel/room catalogue API used by this page.
- The Contact page collects guest contact information, a selected room, check-in/check-out dates and times, message, and displays a client-side total estimate. It sends `POST /api/inquiries`.
- The chatbot has manual and assisted booking paths. Its form and assisted conversation submit to `POST /api/booking-inquiry`; the FAQ/chat route is `POST /api/chat`. Chat messages are saved in browser local storage with a 24-hour expiration policy; this is not account-linked booking history.
- Availability is **not a live room search**. The UI displays blocked dates fetched from the Express backend and disables some dates. The Express layer checks blocked-date conflicts on inquiry/chat booking submission. It does not expose a customer-facing search for rooms by hotel, dates, occupancy, or room category.
- The Java module has a JPA `Booking` entity and `BookingService` methods for conflict checking, creating a pending booking, confirming it, and listing rooms marked available. A WhatsApp-only `POST /api/whatsapp/book-room` invokes booking creation. No public room search/CRUD controller or React integration was found. Its room conflict logic checks existing pending/confirmed reservations, but the presence of these classes does not make the website’s inquiry flow a fully wired reservation system.
- The chat form presents a booking inquiry and stores it as an inquiry; the browser message may describe the submission as confirmed, but the inspected Express flow is an inquiry record, not a fully confirmed inventory reservation.

### Hotel and room management

- There is no Hotel entity, hotel registration flow, hotel administrator, or hotel CRUD API.
- The public site has a single static room listing. The Java `Room` entity stores name, description, capacity, nightly price, image URL and a boolean availability field; it has no Hotel association or Room Category entity. `DataLoader` seeds two sample rooms when the Java database has none.
- The admin page is limited to inquiry viewing/search and blocked-date editing. It does not manage hotels, room types/categories, individual inventory, rates, or occupancy.

### Authentication, registration, forms, and validation

- No customer registration, customer login, password reset, customer session, JWT issuance/verification, or role-based customer/admin authorization is implemented in the React/API flow.
- `/admin` uses a client-side fixed password check and stores a boolean marker in `localStorage`. This is a prototype gate, not server authentication. The Express endpoints for inquiry/admin data have no authentication middleware in the inspected server code. Do not retain this as a Wipro admin/customer security boundary.
- Contact and chatbot forms use browser-required fields, email input type, phone input hints/pattern, date calendars, and display validation/service errors. The Express inquiry handler uses Zod for basic name/email/phone and size/range checks and blocks dates that conflict with its blocked-date file.
- Current inquiry validation does not establish a comprehensive booking contract: notably it does not replace server-side room availability, account ownership, valid booking lifecycle, and price verification. The booking estimates originate in the client and must not be trusted as the final quote.
- The Java inquiry controller performs only basic required-field checks in its send-mail path. The WhatsApp booking API parses fields and delegates to `BookingService`, with no customer authentication shown.

### Payment, email, and notifications

- Contact UI offers a static PhonePe QR and an online checkout path calling `POST /api/create-payment`. The Express backend creates a PhonePe payment request and returns a redirect URL; callback and normalized payment-webhook routes update inquiry payment state and log events. Webhook code contains Stripe/Razorpay/PhonePe normalization/signature helpers, but it does not represent a complete Wipro Payment microservice or a payment ledger.
- `/payment-success` is a static page and contains no backend payment-status lookup or proof of payment.
- The Java `PaymentController` has a PhonePe-shaped request/callback flow, but its checkout URL is explicitly simulated rather than calling PhonePe. It should not be treated as a production payment integration.
- Express email delivery uses Nodemailer SMTP and/or Resend, with inquiry/admin and customer confirmation helpers and a mail-health route. Email delivery is coupled to the Node API handlers rather than implemented as the requested NotificationService.
- The Java module also has an `EmailService` using Spring Mail and a WhatsApp Cloud API service. Incoming WhatsApp messages are queued/consumed through RabbitMQ. These notification capabilities are useful integration references, not Kafka-based Wipro notification architecture.

## 5. Existing REST API inventory

The root Express API below is the backend currently referenced by the React source. This list reflects route declarations found in `backend/server.js` and `backend/routes/`; it is not a recommendation to preserve all routes.

| Method and path | Existing purpose |
|---|---|
| `GET /`, `GET /health`, `GET /api/health` | Website/health status. |
| `GET /api/blocked-dates`, `PUT /api/blocked-dates` | Read/update blocked dates. |
| `GET /api/health/mail`, `GET /api/debug/cors`, `GET /api/debug/config` | Mail health and diagnostics. |
| `POST /api/test-email` | Administrative/test mail path. |
| `POST /api/send-mail`, `POST /api/inquiries` | Submit an inquiry; both use the same inquiry handler and rate limiter. |
| `GET /api/inquiries`, `GET /api/inquiries/:id` | Read inquiries (optional status filter on the collection route). |
| `GET /api/admins`, `GET /api/admin/mail-metrics` | Return configured admin addresses and mail metrics. |
| `POST /api/create-payment`, `POST /api/payment-callback`, `POST /api/payment/webhook` | Initiate payment, process callback and accept normalized provider webhooks. |
| `POST /api/chat`, `POST /api/booking-inquiry`, `GET /api/faq` | Chatbot conversation, chatbot booking inquiry and FAQ list. |

The separate Java Spring Boot module declares these routes:

| Method and path | Existing purpose |
|---|---|
| `GET /health`, `GET /api/status`, `GET /api/health` | Health/status. |
| `POST /api/send-mail`, `POST /api/send-email` | Inquiry mail and direct email. |
| `GET /api/inquiries`, `GET /api/inquiries/{id}`, `GET /api/admins` | Read inquiry/admin information. |
| `GET /api/debug/cors`, `GET /api/debug/config` | Diagnostics. |
| `POST /api/create-payment`, `POST /api/payment-callback` | PhonePe-shaped payment handling; Java checkout currently simulates its response. |
| `GET /api/admin/conversations`, `POST /api/admin/broadcast`, `POST /api/admin/reply` | WhatsApp admin operations. |
| `POST /api/whatsapp/send`, `POST /api/whatsapp/book-room` | WhatsApp messaging and booking entry point. |
| `GET /webhook/whatsapp`, `POST /webhook/whatsapp` | WhatsApp webhook verification/incoming message processing. |

Neither route set currently supplies the nine Wipro modules’ complete authenticated APIs. The two backends also have overlapping inquiry/payment path names, so a migration must explicitly choose the new API base and contracts rather than accidentally switching between existing servers.

## 6. Database and model inventory

### Express persistence

- Inquiry JSON file: customer contact, requested stay/room, estimated costs, inquiry/payment statuses and payment details.
- Blocked dates: local JSON file accessed through `blockedDatesService`.
- Payment callback history: append-only JSON Lines via `webhookLogger`.
- This is filesystem persistence, not MySQL, and is unsuitable for multi-instance concurrency, transactional inventory guarantees, or the requested JPA relational architecture without replacement/migration.
- The existing inquiry data file was not opened because it may contain personal customer information.

### Java/JPA persistence

| Entity/table | Current shape / limitations |
|---|---|
| `User` / `users` | Unique phone number, name, email and timestamps; no password credential, roles or registration/auth lifecycle. |
| `Room` / `rooms` | Name, description, capacity, price, image URL and boolean availability; no Hotel or RoomCategory association. |
| `Booking` / `bookings` | User, room, date range, guest count, total and `PENDING/CONFIRMED/CANCELLED/COMPLETED` status. No payment entity/ledger or operational check-in/out fields/flows. |
| `Inquiry` / `inquiries` | Contact/message/stay, inquiry ID/status/timestamps and map-like payment attributes. It represents the legacy inquiry process, not the normalized full Wipro booking domain. |
| `Conversation` / `conversations` | WhatsApp phone, conversation state, JSON context and last activity. |

Repositories exist for those models; no Hotel, RoomCategory, Review, dedicated Payment, or Notification persistence model was found. MySQL connector 8.4.0 is in the POM; Java default properties declare MySQL and the development profile declares H2. The supplied Java Compose service is MySQL 8.0. The runtime production database and its actual schema were not inspected.

## 7. Nine-module Wipro mapping

| # | Required module | Existing capability | Assessment / work required |
|---|---|---|---|
| 1 | Customer Registration and Login | Contact forms collect name/email/phone. Java `User` stores name/email/phone; WhatsApp booking can create a phone-only user record. | **Missing.** Implement customer registration/login, password hashing/credential lifecycle, JWT, role definitions and server-enforced RBAC. Admin localStorage gate is not reusable security. |
| 2 | Hotel Registration and Management | Resort branding/content; room model exists. | **Missing.** Add Hotel domain/service/API, owner/admin authorization, registration/profile CRUD and hotel-to-room relationships. |
| 3 | Room Category Management | Static single room type in frontend; Java `Room` has a free-form name. | **Missing.** Define categories and relations, category CRUD, capacity/rate/amenity policy, and connect hotel inventory. |
| 4 | Room Availability Search | Frontend blocked-date calendar; Express blocked-date conflict check; Java has a partial room-overlap method and `getAvailableRooms()`. | **Partial groundwork only.** Expose authenticated/appropriate search by hotel, dates, guests and category; query inventory by overlapping reservations, return current rates and enforce concurrency on booking. |
| 5 | Online Room Booking | Inquiry form and chatbot send booking inquiries; Java `BookingService` persists a pending booking through WhatsApp endpoint. | **Partial, not a unified booking flow.** Replace inquiry-as-booking and wire the React flow to BookingService/API; validate availability, guest identity, quote and lifecycle server-side. |
| 6 | Check-in and Check-out Management | Date/time collection and booking status enum (`COMPLETED`). | **Missing.** Add authorized operational check-in/out actions, timestamps/status transitions, staff-facing UI/API, and validations. No current operational workflow exists. |
| 7 | Payment and Billing | Express PhonePe payment initiation/callback/webhook and QR/manual payment display; Java payment controller currently simulates checkout. | **Partial.** Centralize provider integration in PaymentService, persist payment/transaction/invoice state, verify provider events, compute billing server-side, reconcile/refund as scope requires, and show verified payment status in UI. |
| 8 | Customer Reviews | No review page, model, route, or service found. | **Missing.** Define authenticated post-stay review creation, hotel/booking association, moderation/visibility policy and retrieval. |
| 9 | Booking History | Admin can list all inquiries; chatbot stores limited messages in local storage. | **Missing.** Add user-scoped booking list/details/status/payment history APIs and a signed-in customer UI; keep authorization at the API boundary. |

## 8. Backend components that cannot be reused unchanged for Wipro compliance

“Cannot reuse” here means **cannot be carried over as the compliant implementation unchanged**. Some domain concepts, UI integrations and notification/payment behavior may be ported or adapted after review.

1. **`backend/server.js` and its Express modules:** Java/Spring is the required backend stack. The Node application is a useful behavior reference, but its route handlers, middleware, file persistence and Node dependency graph cannot constitute the Wipro Java microservices.
2. **The existing `whatsapp-backend` as a single backend:** Spring Boot/JPA components provide a Java starting point, but it is one application with legacy controllers, not Auth/User/Hotel/Room/Booking/Payment/Review/Notification services, API Gateway, and Service Discovery.
3. **Java version and module dependencies:** `pom.xml` targets Java 25 rather than 21. RabbitMQ/AMQP is used for message delivery; Kafka 4.4.0 is the stated Wipro requirement. No OpenAPI dependency/configuration was found. Align versions/dependencies only after compatibility review.
4. **Existing security/auth assumptions:** the front-end local password flag, the backend’s unguarded inquiry/admin routes, and the unused JWT configuration property do not meet Spring Security + JWT + RBAC requirements. Replace the mechanism rather than building on its trust boundary.
5. **Current inquiry-centric storage model:** Node JSON data and the Java `Inquiry` entity are not an adequate canonical booking/inventory/payment model. The JSON file must not be the production source of truth for Wipro. The Java legacy model can inform migration mappings but needs extension/replacement.
6. **Current payment paths as a complete billing solution:** the Java controller’s simulated redirect is not a live gateway integration; the React success page is static; and the Express payment functionality is not separated into the required service. Retain the proven provider behavior only after independently validating payment creation, signature/callback semantics, persistence and reconciliation.
7. **Current WhatsApp/RabbitMQ processing as Kafka notification architecture:** WhatsApp API and email behavior can be integrated behind NotificationService, but RabbitMQ queues and the current consumer are not the requested Kafka 4.4.0 event architecture.
8. **Current public/debug/admin APIs:** expose only reviewed, secured contracts through the Wipro gateway. Avoid retaining debug routes or unauthenticated access to guest inquiry records as production application APIs.

## 9. Integration requirements for the Stayline Spring Boot backend

The frontend should integrate against a **single documented API Gateway base URL**, not select between the legacy Express and Java services. Required coordination before integration:

1. **Agree API contracts and ownership.** Define versioned REST paths, request/response DTOs, error shape, pagination, date/time and INR representations, validation rules, and service ownership for Auth, User, Hotel, Room, Booking, Payment, Review and Notification. Keep inquiry-only endpoints distinct from actual booking operations.
2. **Implement gateway and discovery first.** React should target the gateway; service-to-service locations should resolve via the required discovery mechanism. Do not put downstream service URLs or secrets in Vite/client variables.
3. **Add auth to the shared client.** Define login/registration responses, JWT access/refresh policy, token storage policy and expiration behavior with the backend owner. `apiFetch` needs an authorization-header strategy, safe 401/403 handling, and no secret-bearing logs. Protect admin/staff routes server-side; hiding links is not authorization.
4. **Replace static inventory with API-backed models.** `Rooms` and booking selectors should read hotels, categories and rooms from APIs. Keep room/gallery presentation but make images and rate data properties of API results. Query availability for selected dates/occupancy and revalidate on booking confirmation.
5. **Unify booking lifecycle.** Contact and chatbot flows should submit a server-side booking request with authenticated customer, hotel, room/category, dates, guests and idempotency strategy. The backend determines availability, total price and state; UI success must distinguish inquiry received, booking pending, confirmed and payment-required states.
6. **Separate payments from browser estimates.** Create payment sessions from a backend-calculated booking amount; return a provider redirect/client secret as appropriate; receive verified callbacks in PaymentService; expose status to the customer; show success only after status verification. Retire/replace the static PhonePe QR if Wipro requires traceable online billing.
7. **Map operational and customer features.** Add staff APIs/UI for check-in/check-out, authenticated booking history for each customer, and review submission tied to an eligible completed stay.
8. **Notifications/events.** Confirm which booking/payment/review events must be published through Kafka and consumed by NotificationService. The React client should not send SMTP, Kafka, or provider credentials. Email/WhatsApp are downstream delivery adapters.
9. **Data migration decisions.** If the existing inquiry file or legacy JPA records are to be retained, agree a privacy-safe migration/retention plan and explicit mapping from inquiry to user/booking/payment. Do not assume inquiries are confirmed bookings or silently import sample seed rooms as production inventory.
10. **Resolve overlapping legacy API paths.** Root Express and Java modules both define inquiry/payment route families. Configure the app once to use the Stayline gateway, and remove any accidental fallback to an unrelated same-origin legacy handler.

## 10. Missing functionality and readiness gaps

- Customer registration, sign-in, password management, JWT lifecycle and customer/admin/staff RBAC.
- Hotel owner/administrator registration and hotel management.
- Room-category administration and hotel-to-room inventory relationships.
- Search results based on real room inventory, requested dates, category and occupancy.
- Atomic/concurrency-safe reservation and server-owned pricing.
- Staff check-in/check-out workflow and lifecycle timestamps.
- Wipro-compliant payment/billing state, invoices/receipts and verified transaction history.
- Customer review creation, association, moderation and display.
- User-scoped booking history and authorization.
- Required AuthService, UserService, HotelService, RoomService, BookingService boundary, PaymentService, ReviewService, NotificationService, API Gateway and Service Discovery.
- Kafka 4.4.0 event producer/consumer architecture, Swagger/OpenAPI, automated JUnit/Mockito coverage, and a Java 21 configuration.
- MySQL 8.4 deployment alignment; current Java Compose service says 8.0, and a dev H2 profile is also configured.
- A single deployment/API topology for the React client and Stayline backend.

No test source directory was present in the inspected source listing. `spring-boot-starter-test` is declared in the Java POM, but declared dependencies alone do not establish that the required JUnit/Mockito tests exist.

## 11. Environment and deployment configuration

### Environment/configuration files

- Root `.env.example` describes Vite API URL, Node port/host, CORS origin, mail provider, Resend/SMTP-related settings and contact/admin addresses.
- `backend/.env.example` describes mail configuration, PhonePe values, frontend/backend URLs and support details.
- Root local/production env files and a local backend environment file are present. Their values were intentionally not read or copied into this report. Keep secrets in the appropriate local secret store/platform; do not carry them into frontend bundles or source control.
- Java `application.properties` and `application-dev.properties` configure server/mail/database, application addresses, PhonePe, Redis, RabbitMQ, WhatsApp and a JWT secret property. Only property names and JDBC driver families were inspected; values are omitted.
- `.env.example` files document the legacy provider configuration, not the final Wipro microservice configuration.

### Deployment files found

- Root `Dockerfile`: multi-stage Node build, copies `dist/` and Express backend, runs root `npm start`.
- `Dockerfile.frontend`: Node-based Vite build/preview image.
- `Dockerfile.backend`: Node Express image.
- Root `docker-compose.yml`: Nginx, frontend and backend containers.
- `nginx.conf`: reverse proxy for frontend and API.
- `railway.json`, `nixpacks.toml`: Railway build/start configuration for the Node project.
- `vercel.json`: static frontend build plus API rewrite to a legacy Railway backend URL.
- `whatsapp-backend/docker-compose.yml`: MySQL 8.0, Redis 7 and RabbitMQ services; not Kafka 4.4.0. Its local sample credentials are not suitable for deployment.
- Java `README.md` documents running the Java module with MySQL/H2 and deploying via Railway, but no Java application Dockerfile or microservice deployment manifests appeared in the inspected tree.

**Deployment caveat:** the existing Node deployment files appear to describe different ports and API path handling: the root Compose/Nginx config proxies to port 3000, while the backend Dockerfile exposes 5000 and the Express server defaults vary by environment; the Nginx API `proxy_pass` also has a trailing slash that can rewrite the `/api/` prefix. Treat these legacy deployment artifacts as unverified, not as the Stayline deployment design. Confirm actual platform configuration before reusing them.

## 12. Recommended implementation sequence (after approval)

1. **Lock scope and preserve the site.** Confirm Wipro submission branding, whether React must be plain JavaScript or TypeScript is acceptable, customer/admin/staff roles, booking lifecycle, room inventory model, payments and review policy. Keep the existing website assets and pages available as the visual baseline.
2. **Establish the compliant Java platform.** Set Java 21 and a compatible Spring Boot baseline; establish build conventions, configuration/secrets, database migrations, CI checks and service-to-service observability.
3. **Build shared architecture.** Implement Service Discovery and API Gateway, versioned OpenAPI contracts, common error/validation conventions and Kafka 4.4.0 integration. Confirm the exact supported Kafka deployment and client compatibility.
4. **Create relational domain and secure identity.** Design MySQL 8.4 schema and migrations for users, roles, hotels, room categories/rooms, bookings, payments and reviews. Implement AuthService/UserService, password hashing, JWT and Spring Security RBAC before exposing administration or guest data.
5. **Implement hotel and inventory operations.** Deliver HotelService and RoomService CRUD, category management, staff ownership/authorization, rates and inventory.
6. **Implement availability and booking.** Add overlap/concurrency-safe availability and BookingService. Calculate prices and enforce all availability/date/occupancy constraints on the server. Add booking statuses and customer-scoped history.
7. **Implement payment and notifications.** Deliver PaymentService with verified provider events and persisted billing state; publish/consume Kafka events through NotificationService for confirmations and booking/payment lifecycle notices.
8. **Implement operations and reviews.** Add check-in/check-out controls and service operations; then add eligible-customer review submission, moderation and display.
9. **Adapt React incrementally.** Preserve and retheme the navigation, resort/property content, room/gallery components and responsive layouts. Replace static room data, inquiry-as-booking, local admin login, chatbot submission and mock payment-success behavior with authenticated gateway contracts. Add customer login, search/results, booking, history, reviews and staff/admin screens.
10. **Verify before deployment.** Add JUnit/Mockito tests for each service/API and security/booking/payment edge cases; add React flow checks, Swagger/OpenAPI review, Kafka event tests, integration tests against MySQL 8.4, and deployment configuration validation. Reconcile or retire the legacy Express/WhatsApp backend only after required existing resort functionality has a tested replacement.

---

**Inspection status:** complete. **Implementation status:** not started. Awaiting approval before any source or infrastructure changes.
