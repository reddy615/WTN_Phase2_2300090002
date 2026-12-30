# Project Structure Analysis

**Audit scope:** local repository `D:\WIPRO PROJECT {Doctors farms}`. This report describes the source as found; it does not treat the separately approved Stayline repository as part of Doctors Farms.

## Executive assessment

Doctors Farms is a full-stack resort website with a React/TypeScript/Vite presentation app, a Node.js/Express API that persists to JSON files, and a separate auxiliary `whatsapp-backend` Spring Boot application. The repository does **not** contain a MongoDB or Mongoose implementation. No MongoDB/Mongoose dependency, schema, connection configuration, or model was found in the repository or package lockfiles. The README and deployment guide explicitly describe JSON file storage.

The `whatsapp-backend` is a distinct, single Spring Boot application focused on WhatsApp, inquiries, email, and basic booking prototypes. It is not Stayline and does not provide the Wipro seven-service architecture.

## Top-level structure

Generated/dependency trees such as `node_modules`, `dist`, and Maven `target` are excluded from this source inventory.

```text
Doctors Farms/
├── src/                         React + TypeScript frontend (32 files)
│   ├── App.tsx                  React Router route table and shared shell
│   ├── main.tsx                 Vite/React browser entry point
│   ├── components/              Shared UI and chatbot components
│   ├── config/api.ts            Fetch wrapper and API base URL policy
│   ├── data/rooms.ts            Static one-room catalog and price formatter
│   ├── hooks/useBlockedDates.ts  GET/PUT blocked-date state
│   ├── pages/                   11 routed page components
│   ├── utils/dateHelpers.ts     Local date-key utilities
│   └── style.css                Tailwind directives and custom CSS
├── backend/                     Node/Express API (12 files)
│   ├── server.js                API, static/Vite serving, middleware, startup
│   ├── routes/                  Chat and payment-webhook routers
│   ├── services/                JSON storage, email, payment, chatbot helpers
│   ├── inquiries.json           Existing JSON inquiry store (contents not inspected)
│   ├── package.json             Express runtime dependencies
│   └── .env.example             Backend configuration names/placeholders
├── whatsapp-backend/            Separate Spring Boot monolith (27 Java files)
│   ├── pom.xml                  Maven dependencies and Java/Spring versions
│   ├── src/main/java/.../
│   │   ├── controller/          Inquiry, payment, WhatsApp, admin, health, email
│   │   ├── service/             Booking, inquiry, WhatsApp, email, conversation
│   │   ├── repository/          Spring Data JPA repositories
│   │   ├── model/               User, Room, Booking, Inquiry, Conversation
│   │   └── config/              CORS/static resources and RabbitMQ queue
│   ├── src/main/resources/      MySQL/default and H2 development properties
│   └── docker-compose.yml       MySQL 8.0, Redis 7, RabbitMQ 3 for this app
├── public/                      Resort and property images/icons (21 listed assets)
├── scripts/                     Three Python favicon-generation scripts
├── docs/                        Existing project guides and prior Wipro reports
├── package.json                 Frontend/tooling package manifest
├── vite.config.ts               Vite React plugin and host settings
├── tsconfig.json                Strict TypeScript compiler settings
├── tailwind.config.js/.cjs      Duplicate brand-palette configurations
├── postcss.config.js            Selects Tailwind CJS config and Autoprefixer
├── Dockerfile*                  Combined, backend, and frontend Node images
├── docker-compose.yml           Nginx + frontend + Node backend composition
├── nginx.conf                   Reverse proxy from port 80 to frontend/API
├── vercel.json                  Static frontend build and legacy API rewrite
├── railway.json / nixpacks.toml Railway and Nixpacks deployment descriptions
└── .env.example / .env.production / .gitignore / .dockerignore
```

### Source file counts

| Area | Count from local file inventory | Notes |
|---|---:|---|
| `src/` | 32 | 25 `.tsx`, 5 `.ts`, 2 `.css`. |
| `src/pages/` | 11 | Route targets listed below. |
| `backend/` | 12 | 9 `.js`, 3 `.json` files, including manifests and inquiry data. |
| `whatsapp-backend/src/main/java/` | 27 | 7 controllers, 5 model classes, 5 repositories, 6 services, 2 config classes, and 2 application/bootstrap classes. |
| `whatsapp-backend/src/test/` | 0 files found | Test dependency is declared, but no test source tree was found. |

These are source-tree file counts, not runtime or test counts.

## Frontend pages and routes

`src/App.tsx` wraps the page shell with `Navbar`, `Footer`, `WhatsAppButton`, `ChatBotWidget`, and `PromotionalPopup`. `src/main.tsx` mounts it in `BrowserRouter`. There is no route-level authentication guard or explicit not-found route in the inspected route table.

| Route | Page | Purpose in current project |
|---|---|---|
| `/` | `Home.tsx` | Resort marketing, wellness packages, links to contact and rooms. |
| `/rooms` | `Rooms.tsx` | Static room cards and image gallery. |
| `/about` | `About.tsx` | Resort description. |
| `/activities` | `Activities.tsx` | Resort experiences/packages. |
| `/dining` | `Dining.tsx` | Dining information. |
| `/gallery` | `Gallery.tsx` | Static public image gallery. |
| `/contact` | `Contact.tsx` | Contact details and booking-inquiry form; PhonePe flow embedded. |
| `/admin` | `Admin.tsx` | Inquiry list, blocked-date editor, admin contact display. |
| `/payment-success` | `PaymentSuccess.tsx` | Static success message; does not query/verify a payment. |
| `/privacy-policy` | `PrivacyPolicy.tsx` | Static policy page. |
| `/terms-conditions` | `TermsConditions.tsx` | Static terms page. |

## Existing API and integration structure

### Node/Express application

`backend/server.js` constructs the Express app, configures CORS, Helmet, JSON parsing, request logging and rate limiting; serves Vite middleware in development or `dist` in production; and defines the main API. It mounts `backend/routes/chatRoutes.js` and `backend/routes/paymentWebhook.js`.

The current routes include:

- Health/configuration: `GET /health`, `GET /api/health`, `GET /api/health/mail`, `GET /api/debug/cors`, `GET /api/debug/config`.
- Blocked dates: `GET /api/blocked-dates`, `PUT /api/blocked-dates`.
- Inquiry/email: `POST /api/send-mail`, `POST /api/inquiries`, `GET /api/inquiries`, `GET /api/inquiries/:id`, `GET /api/admins`, `GET /api/admin/mail-metrics`, `POST /api/test-email`.
- Payments: `POST /api/create-payment`, `POST /api/payment-callback`, `POST /api/payment/webhook`.
- Chatbot: `POST /api/chat`, `POST /api/booking-inquiry`, `GET /api/faq`.

The inquiry and blocked-date stores are filesystem JSON, not MongoDB. Payment events are appended to a JSONL file when the webhook logger runs. There are no Express routes for customer accounts, hotels, room-category CRUD, actual availability inventory, check-in/out, reviews, or customer booking history.

### Separate `whatsapp-backend`

This Maven application has controllers for inquiry/email, PhonePe, WhatsApp, administration, and health. It has JPA model/repository/service classes, a JSON inquiry migration at startup, and a RabbitMQ message consumer. Its routes overlap several Express names, but it is a separate application and is not shown as a service in the root Node deployment. Do not treat it as the Wipro microservice backend or assume it is running alongside Express.

Its controller source exposes `GET /health`; `GET /api/status` and `/api/health`; `POST /api/send-mail`, `/api/send-email`, `/api/create-payment`, `/api/payment-callback`; `GET /api/inquiries`, `/api/inquiries/{id}`, `/api/admins`, `/api/debug/cors`, `/api/debug/config`; `POST /api/whatsapp/send`, `/api/whatsapp/book-room`; `GET /api/admin/conversations`; `POST /api/admin/broadcast`, `/api/admin/reply`; and `GET/POST /webhook/whatsapp`. These are auxiliary application routes, not Wipro/Stayline endpoints.

Named Java services are `BookingService`, `InquiryService`, `ConversationService`, `WhatsAppService`, `EmailService`, and `MessageConsumer`. Named repositories are `BookingRepository`, `ConversationRepository`, `InquiryRepository`, `RoomRepository`, and `UserRepository`. Controllers are `AdminController`, `EmailController`, `HealthController`, `InquiryController`, `PaymentController`, `WhatsAppApiController`, and `WhatsAppWebhookController`. `AppConfig` configures CORS/static SPA resources; `RabbitMQConfig` declares the WhatsApp queue.

## Persistence, environment, and deployment

- **Node API:** `backend/server.js`, `backend/services/blockedDatesService.js`, `backend/services/chatService.js`, and `backend/services/webhookLogger.js` read/write `inquiries.json`, `blocked-dates.json`, and `payment-events.jsonl`. Some files are created on demand. No SQL or Mongo client is used in this application.
- **Java auxiliary app:** JPA entities map to MySQL in the default profile and H2 in the `dev` profile. `DataLoader.java` seeds sample rooms and attempts a one-time inquiry JSON import when the respective repositories are empty. This is separate from the Node process.
- **Configuration:** root `.env.example`, `backend/.env.example`, Vite `VITE_API_URL`, Node `process.env` variables, and Java `application.properties`/`application-dev.properties`. A tracked `.env.production` declares `VITE_API_URL`; its value is intentionally omitted from this report. Actual secret values were not inspected or copied.
- **Node deployment files:** root `Dockerfile`, `Dockerfile.backend`, `Dockerfile.frontend`, root `docker-compose.yml`, `nginx.conf`, `vercel.json`, `railway.json`, and `nixpacks.toml`.
- **Java auxiliary deployment:** its own `docker-compose.yml` declares MySQL 8.0, Redis 7, and RabbitMQ 3; it is not the root Node compose stack and does not declare Kafka or Spring Cloud Gateway/Discovery.
- **Static/code assets:** `public/` has resort/room/gallery images, a PhonePe QR image, icons, favicon files, and promotional imagery. Styling is Tailwind utility classes plus `src/style.css` and `ChatBot.css`; responsive utility classes and chatbot media styling are present.

## Documentation and tests

Existing root documentation includes `README.md`, `CHANGES_SUMMARY.md`, `DEPLOYMENT_GUIDE.md`, `RAILWAY_DEPLOYMENT.md`, `RAILWAY_SETUP.md`, `RAILWAY_SETUP_CHECKLIST.md`, `RAILWAY_FIX_COMPLETE.md`, `PRODUCTION_API_FIX.md`, `GLOBAL_API_FIX.md`, `FIX_INQUIRY_ERROR.md`, `BACKEND_DEBUG_GUIDE.md`, `CRITICAL_DEBUG_CHECKLIST.md`, `QUICK_TEST_GUIDE.md`, `ADMIN_SECURITY.md`, `EMAIL_SETUP_GUIDE.md`, `CHATBOT_SETUP_GUIDE.md`, `CHATBOT_QUICK_START.md`, `CHATBOT_ENV_SETUP.md`, `CHATBOT_IMPLEMENTATION_SUMMARY.md`, and `summary.md`. `whatsapp-backend/README.md` documents the auxiliary Java app. The repository also contains the two prior Wipro audit/integration reports under `docs/`.

Some documentation conflicts with source: the root README describes JSON storage and, in a later section, calls the booking form a UI stub; current source has a server inquiry form and PhonePe checkout call. `whatsapp-backend/README.md` describes a Java prerequisite lower than its POM's Java level and describes simulated payment. Source and manifests take precedence for this audit.

No frontend test/lint script or application test files were found in root or `backend`. The Java POM declares the Spring Boot test starter, but no Java test source was found. Builds/tests and live service behavior were not run; runtime delivery and deployment reachability are **CANNOT VERIFY**.

## Wipro scope boundary

The official Wipro source document was not found in the repository or searched local Downloads/user-file locations. This report uses the nine modules and stack explicitly supplied in the user request. Additional official scoring criteria beyond that supplied list are **CANNOT VERIFY**. The previously approved Stayline backend is a distinct project and is referenced only as a separate target in the migration report.
