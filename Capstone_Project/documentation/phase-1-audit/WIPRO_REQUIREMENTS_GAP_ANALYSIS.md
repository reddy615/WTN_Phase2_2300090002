# Wipro Requirements Gap Analysis

## Conclusion

The Doctors Farms project is a reusable React presentation foundation, but it does not currently implement Wipro Capstone Project No. 13. The main Express API is an inquiry/payment/chat service backed by JSON files. The separate `whatsapp-backend` is an auxiliary monolith, not the target microservice architecture. The approved Stayline project is separate and supplies the intended Spring Boot backend; integrate with it rather than recreating it.

The official Wipro requirements document was not found locally. This comparison uses the nine modules and technology requirements in the user prompt. Additional official acceptance criteria are **CANNOT VERIFY**.

## Functional comparison

| Wipro module | Doctors Farms evidence | Gap and status |
|---|---|---|
| Customer Registration and Login | Hardcoded browser-only admin login; no customer auth/account route. | **NOT IMPLEMENTED**: customer registration/login, JWT session, user profile, role/ownership enforcement missing. |
| Hotel Registration and Management | Resort content and images; no Hotel entity/API/admin CRUD. | **NOT IMPLEMENTED**: no managed hotel catalog or protected hotel lifecycle. |
| Room Category Management | One static room entry and a separate Java room model with no Hotel link. | **NOT IMPLEMENTED**: no categories, inventory units, capacity/rate CRUD or hotel relation. |
| Room Availability Search | Date picker plus admin-maintained blocked-date array; simple Java overlap helper. | **PARTIALLY IMPLEMENTED**: date handling exists, but no public inventory-based search or returned available offer list. |
| Online Room Booking | Inquiry form, email receipt, PhonePe initiation, chatbot inquiry; separate Java pending Booking. | **PARTIALLY IMPLEMENTED**: no integrated target reservation tied to authenticated user and live inventory; an inquiry is not a confirmed booking. |
| Check-in and Check-out | Dates/times are requested in forms. | **NOT IMPLEMENTED**: no staff lifecycle operations or status-authorized check-in/out. |
| Payment and Billing | PhonePe route/callbacks and a QR asset; Java auxiliary endpoint simulates a redirect. | **PARTIALLY IMPLEMENTED**: no unified target payment state/invoice UI; PhonePe runtime is unverified and Stayline is explicitly a simulator. |
| Customer Reviews | No source model/API/UI. | **NOT IMPLEMENTED**. |
| Booking History | Admin inquiry list only; no customer-owned reservations/trips. | **PARTIALLY IMPLEMENTED**: an inquiry list is not a reservation history and has no customer ownership isolation. |

**Count:** 0 fully implemented, 4 partial, 5 not implemented.

## Microservice and technology comparison

| Requirement area | Doctors Farms state | Gap |
|---|---|---|
| Seven business microservices | One Express process plus an auxiliary Java monolith. Some inquiry, booking, payment, and notification behavior is embedded in those applications. | No seven independently deployed Spring Boot services in this repository. |
| Spring Cloud Gateway | Nginx reverse proxy exists. | No Spring Cloud Gateway route/security service. |
| Service Discovery | No registry configuration. | Missing. |
| Java 21 / Spring Boot microservices | Auxiliary Java app declares Java 25/Spring Boot 3.5.13. | Wrong component and version for the requested service architecture. |
| Spring Security/JWT/RBAC | Spring Security dependency and JWT secret property only; no configured JWT processing/role policy found. Browser localStorage admin flag is not server authorization. | Missing actual authentication and role enforcement. |
| MySQL 8.4 / JPA / Hibernate | Java auxiliary project has JPA/MySQL dependencies, but nested Compose is MySQL 8.0. Main Express app stores JSON. | Not a unified Wipro data layer or target version. |
| Kafka 4.4.0 | Java auxiliary uses RabbitMQ. | Missing; RabbitMQ is not Kafka. |
| REST APIs | Express and Spring controllers exist for inquiries, mail, payment, chatbot, and WhatsApp. | No complete target hotel/account/inventory/reservation/review/notification API set. |
| Validation and exceptions | Zod inquiry/webhook checks, manual Java checks, route catches. | No consistent service DTO validation/error contract across the required workflow. |
| Logging | Console logs and Logback dependency. | No verified structured/correlated microservice logging. |
| OpenAPI/Swagger | No dependency/spec/UI found in the local backend manifests/source. | Missing. |
| JUnit/Mockito | Spring test starter declared, no test files; no frontend/Express tests found. | No verifiable JUnit/Mockito or application test evidence in this repository. |

## Technology disposition summary

### Retain

- React presentation code, TypeScript (subject to official “React JS” interpretation), Vite tooling, Tailwind brand system, responsive layout patterns, gallery/lightbox, and relevant images.
- Existing non-Wipro marketing content only if it remains in product scope.

### Modify

- Frontend routes, navbar, API helper, auth/session behavior, hotel/search data, forms, admin UI, payment messaging, and deployment API routing.
- Date picker integration: preserve presentation, stop treating manually blocked JSON dates as inventory truth.
- Email/contact/chatbot/WhatsApp UX only after deciding whether it remains as a separate legacy capability.

### Replace on the Wipro path

- Express JSON inquiry and blocked-date behavior as the booking system of record.
- Hardcoded browser admin login and localStorage authorization flag.
- Static room list and PhonePe/QR payment-success presentation as Wipro inventory/billing behavior.
- Auxiliary `whatsapp-backend` as a proposed Wipro microservice implementation.

### Newly supplied by the approved separate target

- Stayline services, gateway, service discovery, Kafka, MySQL 8.4 schema, Spring Security/JWT, and OpenAPI contracts are already present in the separate target project per the previous integration-readiness inspection. Do not duplicate them in Doctors Farms.
- No new Wipro backend service should be developed during this audit. Actual Stayline runtime/deployment validation remains **CANNOT VERIFY** here.

## Data and migration gaps

- There are no MongoDB collections or Mongoose schemas in the local source; the stated MongoDB/Mongoose architecture cannot be verified.
- Node inquiries and blocked dates are JSON files. The auxiliary Java app has its own MySQL/H2 JPA tables and partially imports inquiry JSON.
- Inquiry records are not automatically equivalent to authenticated accounts, confirmed bookings, or payments. Existing JSON needs reconciliation before any transfer.
- Static Doctors Farms room content does not include Wipro inventory units/categories/hotel IDs.
- The Stayline target schema has accounts, hotels, rooms, bookings, payments, payment_attempts, reviews, outbox, and notices; that is the separate target's actual migration baseline, not an existing Doctors Farms schema.

## Security, integration, and deployment gaps

- Node admin APIs for inquiries/admin contacts/blocked dates have no backend auth middleware in inspected routes. The browser check does not protect the APIs.
- The Node API's PhonePe call and callback delivery were not executed; success page does not validate transaction state. The Java auxiliary payment endpoint is simulated.
- Email provider and chatbot credentials are runtime configuration; mail/OpenAI/WhatsApp delivery is not verified.
- Stayline has no general inquiry, blocked-date, chatbot, or old mail-health endpoint. Those legacy calls need an explicit separate route or must stay out of the Wipro workflow.
- Compose/Nginx/Node port declarations appear inconsistent by static inspection: Express chooses `PORT` or `5000` in production and `5174` otherwise, while the root Nginx upstream targets backend port `3000`; Compose does not explicitly set the matching `PORT`/`NODE_ENV`. No runtime test was performed.
- Vercel points `/api/*` to a legacy backend URL; it is not configured for the approved Stayline gateway.
- Existing root and Java Compose files do not describe the approved Stayline deployment stack; do not modify deployment files in this phase.

## CANNOT VERIFY items

- Official Wipro Word/PDF rubric beyond the criteria pasted in the prompt.
- Any production MongoDB cluster or data outside the current repository.
- Live PhonePe, SMTP/Resend, OpenAI, WhatsApp, Node, Java, or Stayline service availability.
- Actual MySQL migration outcome or completeness of the auxiliary JSON import.
- Real environment secret values; these were not read or copied.
- Windows/Docker compatibility and deployment behavior.

## Audit disposition

The React UI is reusable, but current app behavior must be mapped to the separate Stayline contracts. The seven services should come from Stayline, not from converting or cloning the WhatsApp monolith. Preserve unsupported resort features only as separately scoped legacy/contact functions. Phase 1 makes no source, dependency, DB, or deployment change.
