# Courier Management System (CMS)

A full-stack, production-style **Courier Management System** built with **Spring Boot 3.2 (Java 21)**, **Spring Security 6 + JWT**, **MySQL 8**, and a **React + Bootstrap 5** frontend. Supports three roles — **Admin**, **Customer**, and **Delivery Agent** — with booking, live tracking, agent assignment, invoicing, and an analytics dashboard.

---

## 1. Tech Stack

| Layer      | Technology |
|------------|------------|
| Backend    | Java 21, Spring Boot 3.2, Spring Data JPA, Hibernate |
| Security   | Spring Security 6, JWT (jjwt), BCrypt password hashing |
| Frontend   | React 18, React Router 6, Bootstrap 5, Axios, Chart.js |
| Database   | MySQL 8 |
| Build Tool | Maven (backend), npm (frontend) |
| API Docs   | springdoc-openapi (Swagger UI) |

---

## 2. Project Structure

```
cms/
├── backend/                     # Spring Boot application
│   ├── pom.xml
│   └── src/main/java/com/cms/
│       ├── config/              # Security, CORS, OpenAPI, Data seeder
│       ├── security/            # JWT util, filter, UserDetailsService
│       ├── entity/              # JPA entities + enums
│       ├── repository/          # Spring Data JPA repositories
│       ├── dto/request|response # Request/response DTOs
│       ├── service / service/impl
│       ├── controller/          # REST controllers
│       ├── exception/           # Custom exceptions + GlobalExceptionHandler
│       └── util/                # Tracking number & shipping cost logic
│   └── src/main/resources/application.yml
│
├── frontend/                    # React application
│   └── src/
│       ├── api/                 # Axios instance + service calls
│       ├── context/             # AuthContext (JWT session)
│       ├── components/          # Navbar, Footer, common widgets
│       └── pages/                admin/ customer/ agent/ + public pages
│
├── database/schema.sql          # Optional manual DDL script
└── README.md
```

---

## 3. Prerequisites

- JDK 21
- Maven 3.9+ (or use your IDE's bundled Maven)
- MySQL 8 running locally
- Node.js 18+ and npm
- Spring Tool Suite (STS4) or IntelliJ for backend, VS Code for frontend

---

## 4. Backend Setup (Spring Tool Suite / STS4)

1. **Create the database** (Hibernate will auto-create tables, but you can also run the provided script):
   ```sql
   CREATE DATABASE courier_management_db;
   ```
   Or run `database/schema.sql` directly in MySQL Workbench / CLI.

2. **Import the project** into STS4: `File → Import → Maven → Existing Maven Projects` → select `backend/pom.xml`.

3. **Configure the datasource.** Edit `backend/src/main/resources/application.yml` or set environment variables:
   ```
   DB_USERNAME=root
   DB_PASSWORD=your_mysql_password
   JWT_SECRET=<base64-encoded-secret>   # a default is provided for local dev
   ```

4. **Run the application**:
   - Right-click `CourierManagementSystemApplication.java` → `Run As → Spring Boot App`, or
   - From terminal: `cd backend && mvn spring-boot:run`

5. The backend starts on **http://localhost:8080**.
   - Swagger UI: `http://localhost:8080/swagger-ui.html`
   - On first run, demo data is automatically seeded (see credentials below).

### Demo Credentials (auto-seeded)

| Role      | Username  | Password     | Select this role at login |
|-----------|-----------|--------------|----------------------------|
| Admin     | admin     | Admin@123    | Admin |
| Customer  | customer1 | Customer@123 | Customer |
| Delivery Person | agent1 | Agent@123 | Delivery Person |

> The login page requires selecting a role. It must match the account's actual role, or login is rejected.

---

## 5. Frontend Setup (VS Code)

```bash
cd frontend
npm install
cp .env.example .env       # adjust REACT_APP_API_BASE_URL if needed
npm start
```

The app runs on **http://localhost:3000** and talks to the backend at `http://localhost:8080/api` by default.

---

## 6. Authentication Flow

- `POST /api/auth/register` — self-registration as **Customer** or **Delivery Person** only. Admin accounts cannot be created through this endpoint.
- `POST /api/auth/login` — requires `username`, `password`, and `role` (`CUSTOMER` / `ADMIN` / `AGENT`). The selected role must match the account's actual role or login is rejected with a clear message.
- `POST /api/auth/refresh` — exchanges a valid refresh token for a new pair
- `POST /api/auth/logout` — stateless logout (client discards tokens)
- All protected endpoints require `Authorization: Bearer <accessToken>`
- Role-based route guards: `/api/admin/**`, `/api/customer/**`, `/api/agent/**`
- Passwords are hashed with **BCrypt**; the frontend auto-refreshes expired access tokens via an Axios interceptor.
- **Promoting a user to Admin:** there is no UI for creating Admin accounts (by design). To grant admin access, update the user's role directly in the database:
  ```sql
  UPDATE users SET role = 'ADMIN' WHERE username = 'some_existing_user';
  ```
  Any number of users can be promoted this way — the system is not limited to a single hardcoded admin account. The seeded `admin` account is just a convenience demo login.
- A short optional "registration message" can be submitted at signup; it's stored as a welcome `Notification` on the new account (reuses the existing Notification entity/service).

---

## 7. Courier Status Flow

```
BOOKED → APPROVED → PACKED → OUT_FOR_DELIVERY → DELIVERED
                                                 ↘ FAILED
Bookings may also be CANCELLED by the customer while still in BOOKED status.
```

- **Admin** assigns a Delivery Person to a `BOOKED` courier → status becomes `APPROVED`.
- **Delivery Person** accepts an `APPROVED` delivery → status becomes `PACKED`.
- **Delivery Person** advances the status through `OUT_FOR_DELIVERY` → `DELIVERED`, or marks `FAILED` if delivery couldn't be completed.
- **Admin** can also delete invalid/duplicate bookings entirely (`DELETE /api/admin/couriers/{id}`), which cleans up the courier's tracking history, payment, and invoice records too.

## 8. Pricing & Delivery Date

- **Shipping price** is calculated from **product type + weight** (not distance or express/fragile flags):
  ```
  Total = ₹50 (base) + ₹20 × weight(kg) + product-type surcharge
  ```
  Surcharges: Documents ₹0, Clothing ₹20, Food ₹30, Fragile/Glassware ₹50, Electronics ₹75, Other ₹15.
  Implemented in `util/ShippingCostCalculator.calculate(weightKg, productType)` and exposed via `POST /api/shipping/calculate`.
- **Expected Delivery Date** is chosen directly by the customer at booking time (no distance-based estimation) and validated with `@FutureOrPresent`.
- **Payment method** is Cash on Delivery only — no payment gateway is integrated.

## 9. Tracking Number Format

Auto-generated, guaranteed-unique: `CMS<year><6-digit-sequence>` e.g. `CMS2026000001`.
See `util/TrackingNumberGenerator.java`.

---

## 10. Key API Endpoints

| Method | Endpoint | Role |
|--------|----------|------|
| POST | `/api/auth/register` / `/login` / `/refresh` | Public |
| POST | `/api/auth/forgot-password/check-email` | Public — verifies a registered email exists |
| POST | `/api/auth/forgot-password/reset` | Public — sets a new (encrypted) password |
| GET  | `/api/tracking/{trackingNumber}` | Public |
| POST | `/api/shipping/calculate` | Public |
| POST | `/api/customer/couriers/book` | Customer |
| GET  | `/api/customer/couriers` | Customer |
| PUT  | `/api/customer/couriers/{id}/cancel` | Customer |
| GET  | `/api/customer/couriers/{id}/invoice` | Customer |
| GET  | `/api/customer/notifications` | Customer — status-change updates |
| GET  | `/api/admin/dashboard` | Admin |
| GET  | `/api/admin/couriers/search?trackingNumber=&status=&receiverName=` | Admin |
| PUT  | `/api/admin/couriers/{id}/assign` | Admin |
| PUT  | `/api/admin/couriers/{id}/status` | Admin |
| PUT  | `/api/admin/couriers/{id}/edit` | Admin — edit only expected delivery date & price |
| DELETE | `/api/admin/couriers/{id}` | Admin — deletes invalid/duplicate bookings |
| GET  | `/api/admin/issues` | Admin — all issue reports |
| PUT  | `/api/admin/issues/{id}/resolve` | Admin |
| GET  | `/api/agent/deliveries` | Agent (Delivery Person) |
| PUT  | `/api/agent/deliveries/{id}/accept` | Agent (Delivery Person) |
| PUT  | `/api/agent/deliveries/{id}/status` | Agent (Delivery Person) |
| POST | `/api/agent/issues` | Agent (Delivery Person) — report a courier issue |

Full interactive documentation is available in Swagger UI once the backend is running.

---

## 11. Design Notes / Simplifications

- **Booking vs Courier**: the spec lists both a `Bookings` and a `Couriers` table. In this implementation a *booking* is the act of creating a `Courier` record — they are modeled as a single rich entity (`Courier`) rather than two tables joined 1:1, which keeps the data model normalized and avoids duplicate state. `TrackingHistory`, `Payment`, `Invoice`, `Address`, and `Notification` remain first-class tables as specified.
- **Invoices** are generated on-demand (lazily) the first time a customer views them, then persisted and reused — the frontend offers a "Download / Print" button (browser print-to-PDF) rather than a server-generated binary PDF, keeping the stack dependency-light.
- **Payments** table/entity is modeled for extensibility (COD/UPI/Card) but the booking flow currently only supports Cash on Delivery — no gateway is integrated.
- **Forgot Password** intentionally has no OTP or email delivery step (per the assigned scope): entering a registered email immediately unlocks the "set new password" form. This is a simplified flow suitable for a project/demo, not a production security pattern.
- **Status-change notifications** are simple database rows (reusing the existing `Notification` entity), shown on next page load/refresh of the Customer Dashboard — there are no WebSockets or push notifications.
- **Issue Reports** are a simple database-backed table connecting Delivery Person reports to Admin visibility — no real-time alerts.

---

## 12. Running Both Apps Together

1. Start MySQL.
2. Start backend: `cd backend && mvn spring-boot:run` (port 8080).
3. Start frontend: `cd frontend && npm start` (port 3000).
4. Visit `http://localhost:3000`, register a customer or log in with the seeded demo accounts.

---

## 13. Troubleshooting

- **CORS errors**: confirm `app.cors.allowed-origins` in `application.yml` matches your frontend URL.
- **401 loops**: clear `localStorage` in the browser dev tools and log in again.
- **DB connection refused**: verify MySQL is running on `localhost:3306` and credentials in `application.yml`/env vars are correct.
- **Port already in use**: change `server.port` in `application.yml` (backend) or set `PORT` env var before `npm start` (frontend).
- **"Data truncated for column 'status'" / similar ENUM errors on an existing database**: Hibernate's `ddl-auto: update` adds new tables/columns automatically but does **not** widen existing MySQL `ENUM` columns when new enum constants are added in the Java code. If you started with an older version of this database, run the `ALTER TABLE ... MODIFY COLUMN status ENUM(...)` statements at the bottom of `database/schema.sql` once, then restart the backend. A fresh database created from this version of `schema.sql` (or via a clean `ddl-auto: update` run against an empty database) will not need this.
