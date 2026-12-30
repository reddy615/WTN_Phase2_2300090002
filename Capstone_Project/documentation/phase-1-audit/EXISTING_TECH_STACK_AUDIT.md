# Existing Technology Stack Audit

## Evidence boundary

Versions below are those declared in local manifests/configuration. No dependency installation, build, runtime startup, or deployed-service check was performed. A package version range is not presented as a verified installed version.

## Technologies found

| Area | Local declaration/source evidence | Current use |
|---|---|---|
| Frontend framework | `react` and `react-dom` `^19.2.4` | React app. TSX components and client-side state. |
| Frontend language | TypeScript `~5.9.3`; `tsconfig.json` strict mode | Five `.ts` plus 25 `.tsx` files. |
| Frontend bundler/dev server | Vite `^8.0.0`, `@vitejs/plugin-react` `^6.0.1`; Node engine `>=20.19.0`, npm `>=10.0.0` | `vite.config.ts`, root scripts. |
| Routing | `react-router-dom` `^7.13.1` | `BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`, and search params. |
| CSS | Tailwind CSS `^3.4.3`, PostCSS, Autoprefixer; `@tailwindcss/cli` `^4.2.1` | Tailwind classes, custom CSS. There are both `.js` and `.cjs` Tailwind configs; PostCSS selects `.cjs`. |
| Icons/HTTP | `lucide-react` `^0.408.0`; root `axios` `^1.6.0` | Lucide in chatbot. The main frontend API uses `fetch`; no Axios use was found under `src/`. Backend Node uses Axios for outbound calls. |
| Main backend runtime | Node.js `>=20.19.0`, Express `^4.18.2` | `backend/server.js`; CommonJS files despite package-level ESM in root frontend package. |
| Node middleware | `cors ^2.8.5`, `helmet ^8.2.0`, `express-rate-limit ^8.3.2`, `dotenv ^16.3.1` | CORS/security headers, throttling, environment loading. These do not provide Spring Security/JWT/RBAC. |
| Request validation | `zod ^4.3.6` | Express inquiry schema and payment-webhook schema. |
| Email | `nodemailer ^6.9.4`, `resend ^6.12.0` | Configurable SMTP/Resend email delivery with retries/fallback logic in helper code. Live provider health is **CANNOT VERIFY**. |
| Payment | Axios-based PhonePe checkout route in Node; additional Stripe/Razorpay/PhonePe webhook normalization/signature code | Node `/api/create-payment` calls the configured PhonePe URL; webhook code handles provider events. No billing invoice API is present. `phonepe-qr.png` is a separate static QR asset. Successful production transactions are **CANNOT VERIFY**. |
| Chatbot | Axios in Node `chatService.js`; OpenAI chat-completions request, FAQ fallback | Uses `OPENAI_API_KEY` if configured; otherwise scripted answers. API delivery is **CANNOT VERIFY**. |
| File persistence | Node built-ins `fs`, `path`, JSON/JSONL | Inquiry, blocked-date and payment-event files. No Mongo/Mongoose or SQL client in the Node API. |
| Auxiliary JVM backend | Java `25`, Spring Boot `3.5.13`, Maven POM | Separate `whatsapp-backend`, not the root Express app or Stayline. Java runtime availability is **CANNOT VERIFY**. |
| Auxiliary JVM libraries | Spring Web, Spring Mail, Spring Data JPA, Spring Data Redis, Spring AMQP, MySQL Connector/J `8.4.0`, H2, Spring Validation, Spring Security, Spring Security Crypto `6.4.10`, Thymeleaf, Jackson, Logback | Declared in `whatsapp-backend/pom.xml`. Presence of a dependency alone does not establish a configured Wipro capability. |
| Auxiliary message broker | RabbitMQ `3-management` in nested compose; Spring AMQP and `@RabbitListener` source | WhatsApp message queue `whatsapp.messages`; Apache Kafka is not present in the Doctors Farms source. |
| Deployment | Docker, Docker Compose, Nginx, Vercel, Railway, Nixpacks | Multiple alternative deployment definitions; no deployment was executed. |
| Utilities | Three Python favicon scripts, shell build script, Windows Maven wrapper scripts | Build/asset utilities, not booking backend services. |

### MongoDB/Mongoose finding

**CANNOT VERIFY any external or historic MongoDB data store.** Within this local repository, no MongoDB/Mongoose dependencies, model definitions, schema files, or connection configuration were found. The Node application reads/writes JSON files. The separate Java app uses JPA with MySQL/H2. The project description that calls the current application MongoDB/Mongoose-backed is not supported by the checked-out source.

## Retain / modify / replace / newly introduce classification

This classification is for moving the Doctors Farms presentation toward the user-specified Wipro application; it is not a request to change files in Phase 1.

### Can be retained

- React and the existing component/page foundation. TypeScript is the language used by the current React app; whether the official wording “React JS” restricts TypeScript is **CANNOT VERIFY** because the official document was not found.
- Vite and current frontend build tooling, subject to the target deployment/build compatibility check.
- Existing visual system: Tailwind palette, custom responsive CSS, public resort imagery, reusable gallery/lightbox and presentation patterns.
- Node as a frontend build/runtime tool. Its use for the Wipro hotel business API is not retained by the approved Spring Boot target.
- Useful provider-neutral concepts such as form feedback, date selection, price display, and inquiry email formatting, subject to the Wipro contract.

### Must be modified for Wipro integration

- React API configuration and all calls to legacy Express endpoints; integrate only with verified Stayline contracts or an explicitly retained separate legacy service.
- Room data and date selection: replace static single-room/blocked-date semantics on the Wipro flow with target catalog and actual API availability results.
- Booking/contact form semantics, payment UI, payment-success display, admin login, admin dashboard, and navbar role state. Current inquiry and browser-local admin behavior is not a Wipro reservation/auth model.
- Deployment routing and environment configuration when a gateway URL/deployment topology is approved. Existing Vercel configuration targets the legacy API, not the approved Wipro API Gateway.

### Must be replaced as the Wipro core backend

- The Express API and its JSON file stores are not the required Spring Boot microservice/JPA/MySQL/Kafka backend.
- Do not move JSON inquiries into actual reservations without reconciliation. An inquiry is not proof of a confirmed room booking.
- Legacy PhonePe checkout/callback behavior is not equivalent to the approved Stayline PaymentService contract. Stayline's documented payment is a simulator; do not describe it as a live payment processor.
- The standalone `whatsapp-backend` is not a compliant substitute: it is one application with mixed inquiry/WhatsApp/booking/payment responsibilities, not the required service set.

### Must be newly introduced only if not supplied by the approved target

- The Wipro-required services, API Gateway, Service Discovery, JWT/RBAC, Kafka, MySQL 8.4/JPA/Hibernate service contracts, and OpenAPI/JUnit/Mockito evidence are absent as a coherent architecture in this Doctors Farms repository.
- **Approved target exception:** the separately located Stayline project was inspected in the earlier integration-readiness phase and contains these service modules and configured versions. The audit recommendation is to integrate with that existing backend, not recreate services. Its production/live readiness remains subject to deployment validation.

### Email and payment integration disposition

- **Email:** Nodemailer/Resend sends inquiry/admin/customer emails in the legacy Node service. Stayline notification workflow is a separate Kafka/in-app inbox capability; it is not a drop-in SMTP service. Preserve legacy contact email only if that non-Wipro function remains explicitly in scope.
- **Payment:** Node calls PhonePe when configured; a static QR is also present. The separate Java PaymentController returns a simulated payment URL. Neither current implementation offers the target Stayline billing/invoice flow as one integrated, verified feature.
- **JWT:** `JWT_SECRET` is referenced in Java configuration, but no JWT implementation/dependency, token issue/verification code, or role authorization path was found in the local Java source. No JWT package or auth middleware was found in the Node source.

## Version and documentation discrepancies

- Root frontend dependencies declare React 19/Vite 8/React Router 7. The separate Stayline frontend uses different versions; no dependency change is proposed.
- `whatsapp-backend/pom.xml` declares Java 25/Spring Boot 3.5.13, while its README describes Java 17+; the POM is the build declaration. This is not the approved Wipro Java 21/Spring Boot 4.2.1 target.
- The nested auxiliary compose uses MySQL 8.0, Redis 7, and RabbitMQ 3. The root Doctors Farms compose instead contains Nginx, frontend, and Node backend. The approved Stayline compose is a separate configuration with MySQL 8.4 and Kafka 4.4.0.
- `README.md` has legacy/conflicting setup notes (including a booking-form stub statement) alongside source that implements an inquiry form and PhonePe call. Actual behavior is based on inspected code, not marketing text.

## Environment and secret handling

- Root `.env.example` declares Vite/Node/mail keys; `backend/.env.example` declares mail, PhonePe, and webhook-provider keys. Values are examples/placeholders.
- `.env.production` is tracked and declares `VITE_API_URL`; its value was not copied into this report. No actual secret values were inspected or reproduced.
- Java auxiliary `application.properties` and its nested compose contain literal development-style database/broker credentials and fallback integration placeholders. Values are intentionally omitted. Move/rotate configuration only under an approved security/deployment task; no file was changed here.

## Wipro source-document limitation

No official Wipro Capstone document was found in the local repository or searched local download/user-file locations. This audit applies the nine modules and technical requirements in the user prompt. Any additional official version pin, detailed acceptance rule, or database constraint is **CANNOT VERIFY** until the authoritative document is available locally.
