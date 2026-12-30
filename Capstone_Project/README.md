# Wipro Hotel Booking and Management System

This folder is a security-filtered copy of the Doctors Farms project available in the workspace. It keeps the React application, the Wipro-oriented Maven reactor and MySQL scripts, plus the existing legacy applications and project documentation. Original application/source files were not moved or overwritten. The root `.gitignore` was updated as requested.

The Java modules in this copy are the current project skeleton; their presence does not mean all nine functional modules are implemented. The local functional audit is preserved at `documentation/phase-1-audit/FUNCTIONAL_REQUIREMENTS_COMPLIANCE.md`. It records four areas as partial and five as not implemented. The separate Stayline project referenced by local readiness documentation was not present in this workspace and is not included here.

## Technology stack

- Java 21
- Spring Boot 4.2.1
- Spring Cloud 2026.0.1
- Maven Wrapper 3.10.3
- React 19, TypeScript, Vite, and Tailwind CSS
- MySQL Community Server 8.4 for the Wipro database design
- Existing Node.js/Express applications are retained as legacy/auxiliary code; they are not substitutes for the Wipro service architecture.

## Nine functional modules

The module names and current status below follow the local functional compliance audit:

| Functional module | Current status |
|---|---|
| Customer Registration and Login | Not implemented |
| Hotel Registration and Management | Not implemented |
| Room Category Management | Not implemented |
| Room Availability Search | Partially implemented |
| Online Room Booking | Partially implemented |
| Check-in and Check-out Management | Not implemented |
| Payment and Billing | Partially implemented |
| Customer Reviews | Not implemented |
| Booking History | Partially implemented |

These are scope labels, not a claim that the full Wipro workflows are complete.

## Seven business microservices

The Maven reactor contains these seven business-service modules:

1. `auth-service`
2. `hotel-service`
3. `room-service`
4. `booking-service`
5. `payment-service`
6. `review-service`
7. `notification-service`

It also contains `api-gateway` and `service-discovery` (Eureka). The services are under `backend/`.

## Database architecture

The database design uses one MySQL schema per business service:

- `doctorsfarms_auth`
- `doctorsfarms_hotel`
- `doctorsfarms_room`
- `doctorsfarms_booking`
- `doctorsfarms_payment`
- `doctorsfarms_review`
- `doctorsfarms_notification`

The numbered DDL scripts are in `database/mysql/`. Service-owned data is isolated by schema; cross-service identifiers do not use cross-database foreign keys. Configure each service's `*_DB_URL`, `*_DB_USERNAME`, and `*_DB_PASSWORD` in its runtime environment. The checked-in `database/.env.example` leaves passwords blank. The application-user SQL script requests MySQL-generated random passwords; only an authorized database administrator should run it and securely distribute the generated credentials.

## Running the project

### React frontend

From this directory, install dependencies and start Vite:

```powershell
npm ci
npm exec vite -- --host 127.0.0.1
```

For a production frontend build, run `npm run build`.

### Existing Express API (legacy)

The Express API is retained separately from the Java microservices. Create a local environment file from the safe template, fill only locally supplied credentials, then start the API:

```powershell
Copy-Item backend\.env.example backend\.env
npm --prefix backend ci
npm --prefix backend run dev
```

Do not commit `backend/.env`. The React admin login is a client-side prototype and is not an authentication or authorization boundary.

### Maven services

From this directory, validate the reactor with the wrapper:

```powershell
Set-Location backend
.\mvnw.cmd validate
```

With the required MySQL 8.4 schemas and service environment configured, start each module in its own terminal, for example:

```powershell
.\mvnw.cmd -pl service-discovery spring-boot:run
.\mvnw.cmd -pl api-gateway spring-boot:run
.\mvnw.cmd -pl auth-service spring-boot:run
```

Use the same `-pl <module>` form for the other six business services. Apply database scripts only through an authorized MySQL administrator. These commands describe the configured setup; they are not a claim that the incomplete business workflows have been runtime-validated.

`whatsapp-backend/` is a separate auxiliary legacy application, not one of the seven Wipro business services. Its compose file is retained as legacy configuration and must not be used as the primary MySQL 8.4 setup.

## Project structure

```text
Capstone_Project/
├── backend/                 # Maven reactor, gateway, discovery, seven business services,
│                            # and the existing Express API
├── database/mysql/          # Numbered MySQL schema and user scripts
├── docs/                    # Integration and reuse audits
├── documentation/           # Phase plans, reports, and database documentation
├── public/                  # React static assets
├── scripts/                 # Existing project utility scripts
├── src/                     # React, TypeScript, and CSS application
├── whatsapp-backend/        # Separate auxiliary legacy Java application
├── package.json             # React/Vite project scripts and dependencies
└── README.md
```

The previous Doctors Farms root README is preserved as `DOCTORS_FARMS_README.md`.

## Copy and security notes

- Local `.env` files, build output, dependency folders, logs, runtime inquiry data, and workspace-only IDE settings are excluded.
- Safe `.env.example` templates are retained with placeholder or blank secret values.
- No nested Git repository is included; this folder uses the parent repository.
- Legacy demo credentials in the copied React and auxiliary Java configuration were replaced with environment-based configuration. The originals in the source workspace were not changed.