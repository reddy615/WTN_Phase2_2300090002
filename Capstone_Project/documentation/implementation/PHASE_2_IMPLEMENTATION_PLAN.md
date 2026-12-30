# Phase 2 Implementation Plan

## Objective

Create the Spring Boot 4.2.1 and Spring Cloud 2026.0.1 architecture for the Doctors Farms hotel booking system while preserving the current React frontend and source-only Express backup.

## Repository layout

- The existing root `src/`, `public/`, Vite configuration, and React dependencies remain the frontend baseline.
- `backend/pom.xml` is the Maven parent reactor.
- `backend/service-discovery/` is the Eureka discovery server.
- `backend/api-gateway/` is the Spring Cloud API Gateway.
- `backend/{auth,hotel,room,booking,payment,review,notification}-service/` are independent Spring Boot modules.
- `documentation/implementation/backups/express-backend/` contains the recoverable source-only Express backup.

## Phase 2 deliverables

1. Maven parent reactor using Java 21, Spring Boot 4.2.1, and Spring Cloud 2026.0.1.
2. Maven Wrapper 3.10.3 at `backend/mvnw` and `backend/mvnw.cmd`.
3. Eureka service discovery skeleton on port 8761.
4. Spring Cloud API Gateway skeleton on port 8080.
5. Independent health-ready skeleton applications for all seven required business services.
6. Environment-variable-oriented application configuration; no committed credentials.
7. Reactor build and relevant test verification.
8. Phase completion report and unresolved-issue list.

## Verification gate

- The Maven reactor resolves approved dependency versions.
- Java 21 compilation succeeds.
- Eureka and the gateway application contexts start.
- Every business-service application context starts.
- No original Express source or frontend source is deleted.
- The Express backup contains server, routes, services, package manifests, and JSON stores.
