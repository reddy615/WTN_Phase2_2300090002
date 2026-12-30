# Microservices and Technical Compliance Audit

## Architecture finding

The Doctors Farms root application is **not** a Spring Boot microservices application. Its primary API is one Node.js/Express process. A separate `whatsapp-backend` is one Maven/Spring Boot application containing inquiry, WhatsApp, email, payment, and basic booking classes. It does not have the requested seven independent business services, Spring Cloud Gateway, or service discovery.

The local approved Stayline project is a distinct Wipro backend and was inspected in the earlier integration-readiness phase. Its modules are not files inside this Doctors Farms repository and must not be attributed to it. Do not duplicate its existing services.

Statuses below evaluate the Doctors Farms repository. “Partial” means related behavior/library exists, not that the Wipro architecture requirement is satisfied.

## Seven required services

| Required service | Status in Doctors Farms | Local evidence | Missing for Wipro architecture |
|---|---|---|---|
| AuthService | **NOT IMPLEMENTED** | No customer auth API or account credential service in Node. Java app has a Spring Security dependency and `jwt.secret` property, but no JWT issue/verify code, auth controller, security filter chain, or RBAC annotation was found. | Separate auth service, registration/login/token validation, password hashing and documented role model. |
| HotelService | **NOT IMPLEMENTED** | No Hotel entity, hotel controller, or hotel CRUD in either Doctors Farms backend. | Hotel catalog and authorized management service. |
| RoomService | **NOT IMPLEMENTED** | Node stores one static room in frontend code and only manages blocked dates. Java auxiliary `Room` is not linked to a hotel/category and has only a simple repository. | Room-category inventory, hotel association, capacity/units/rates, availability search, CRUD service. |
| BookingService | **PARTIALLY IMPLEMENTED** | Node accepts booking inquiries, not reservations. Separate Java `BookingService` creates a basic pending JPA booking for the WhatsApp app and checks dates/guest capacity. | Independent Wipro service/API, availability-backed inventory reservation, booking ownership/history, lifecycle operations, idempotency and operational status contract. |
| PaymentService | **PARTIALLY IMPLEMENTED** | Node PhonePe initiation/callback and event-log code; Java auxiliary payment controller labels its response as simulated. These are embedded in monoliths and not a Wipro service. | Target payment/billing service and invoice/status workflow; avoid claiming real processing for the approved Stayline simulator. |
| ReviewService | **NOT IMPLEMENTED** | No review entity, controller, service, or Node route. | Review persistence/API, booking eligibility and authorization. |
| NotificationService | **PARTIALLY IMPLEMENTED** | Node sends email for inquiries; Java app includes email and a RabbitMQ WhatsApp message consumer. These functions are embedded in the Node app/auxiliary monolith. | Separate target notification service and its event/inbox contract. Email/WhatsApp functions are not equivalent to the target service. |

## Required platform and engineering capabilities

| Requirement | Status in Doctors Farms | Evidence and gap |
|---|---|---|
| API Gateway | **PARTIALLY IMPLEMENTED** | Nginx reverse proxy exists in root deployment; it is not Spring Cloud Gateway and does not provide the Wipro microservice route/security integration. |
| Service Discovery | **NOT IMPLEMENTED** | No Eureka/Consul or service registry configuration was found in the repository. |
| Spring Security | **PARTIALLY IMPLEMENTED** | `spring-boot-starter-security` is declared only in the separate Java application. No custom `SecurityFilterChain` or method authorization was found. Node Helmet/CORS are middleware, not authentication/authorization. |
| JWT | **NOT IMPLEMENTED** | A Java `jwt.secret` property and `JWT_SECRET` documentation entry exist, but no token implementation/library or verification path was found. The Node package manifests have no JWT library. |
| RBAC | **NOT IMPLEMENTED** | No server-enforced user roles or role restrictions were found. Browser localStorage admin flag is not an authorization boundary. |
| MySQL | **PARTIALLY IMPLEMENTED** | Auxiliary Java app has MySQL Connector/J 8.4.0 and a MySQL default profile; its nested compose uses MySQL 8.0. The main Express app uses JSON. The Doctors Farms repository therefore does not meet the Wipro MySQL 8.4 target as its unified data layer. |
| Spring Data JPA/Hibernate | **PARTIALLY IMPLEMENTED** | Auxiliary Java app declares Spring Data JPA and defines JPA entities/repositories. It is not the primary Express backend or Wipro service set. |
| REST APIs and CRUD | **PARTIALLY IMPLEMENTED** | Express routes expose inquiry submit/list/detail, blocked-date GET/PUT, payment, chat, and health. Java controllers expose inquiry/WhatsApp/payment/admin routes. There is no complete hotel/category/account/review REST CRUD contract. |
| Apache Kafka | **NOT IMPLEMENTED** | No Kafka client/config/topic/consumer was found. The separate Java app uses RabbitMQ/Spring AMQP; RabbitMQ is not Kafka. |
| Exception handling | **PARTIALLY IMPLEMENTED** | Route-level `try/catch`, response errors, and service logging exist. No shared REST exception-advice layer was found in the Java app; there is no verified common Wipro error contract. |
| Validation | **PARTIALLY IMPLEMENTED** | Node inquiry and webhook Zod schemas and hand-written chatbot checks exist; React uses browser validation. Java uses manual request checks. No target DTO/Bean Validation coverage for the full hotel workflow was found. |
| Logging | **PARTIALLY IMPLEMENTED** | Node `console` request/error logs and Java Logback/console statements exist. No structured cross-service observability or centralized log integration was found. |
| Swagger/OpenAPI | **NOT IMPLEMENTED** | No Springdoc/Swagger dependency, annotations, OpenAPI file, or UI setup was found in `whatsapp-backend` or Node manifests. |
| JUnit | **NOT IMPLEMENTED (tests absent)** | `spring-boot-starter-test` is declared in the Java POM, but no `src/test` files were found. No frontend or Express test files/scripts were found. |
| Mockito | **NOT IMPLEMENTED (tests absent)** | No Mockito test source/use was found. The Spring test starter dependency does not establish test coverage. |

## Version comparison note

The separate Doctors Farms Java app declares Java 25/Spring Boot 3.5.13, not the user-specified Java 21/Spring Boot microservice target. The approved Stayline project is separate and its prior integration inspection recorded Java 21, Spring Boot 4.2.1, Spring Cloud 2026.0.1, MySQL 8.4, and Kafka 4.4.0. Those Stayline versions are not evidence that the Doctors Farms repository itself complies.

## Readiness conclusion

No Wipro microservice is fully implemented in the Doctors Farms repository. Booking, payment, and notification-related logic exists in other shapes, but not as the required service architecture. Since the approved Stayline backend already supplies the target service modules, the appropriate integration path is to use that backend rather than migrate the auxiliary WhatsApp application into duplicate hotel services.

The local official Wipro document was not found. The exact interpretation of any additional rubric requirements remains **CANNOT VERIFY**.
