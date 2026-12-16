# Club Management API (`club-api`)

A production-ready RESTful backend API for university club and member management, built with Node.js, Express, PostgreSQL, Prisma ORM, and Redis caching.

**Live Production URL:** `https://club-api-0jf4.onrender.com`

---

## Tech Stack

* **Runtime & Framework:** Node.js (v20), Express.js
* **Database & ORM:** PostgreSQL (Supabase), Prisma ORM
* **Caching:** Redis (Upstash) with Cache-Aside strategy
* **Authentication & Security:** JWT (Access & Refresh Tokens), Role-Based Access Control (RBAC), Helmet, CORS, Express Rate Limit
* **Logging & Testing:** Pino (`pino-http`), Vitest, Supertest
* **DevOps & Deployment:** Docker, GitHub Actions (CI), Render

---

## Architecture & Key Features

* **Layered Architecture:** Clean separation of concerns across `Routes` $\rightarrow$ `Middlewares` $\rightarrow$ `Controllers` $\rightarrow$ `Services` $\rightarrow$ `Repositories`.
* **Authentication & Authorization:** Stateless JWT authentication paired with Refresh Token rotation and role guards (`ADMIN`, `PRESIDENT`, `MEMBER`).
* **Database Transaction & Pooling:** Atomic operations using Prisma transactions (`$transaction`) and connection pooling via Supabase PgBouncer (Transaction mode).
* **Performance Optimization:** Cache-Aside pattern using Redis (`MISS` / `HIT` tracking) with automatic cache invalidation on write operations (`POST`, `PUT`, `DELETE`).
* **Production Hardening:** Structured JSON logging with request IDs, centralized error handling, proxy trust configuration, and automated CI test pipelines.

---

## API Endpoints Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/auth/register` | Register a new member account | No |
| `POST` | `/auth/login` | Authenticate user and issue JWT tokens | No |
| `POST` | `/auth/refresh` | Refresh expired access token | No |
| `GET` | `/clubs` | List all clubs (with pagination & Redis cache) | No |
| `POST` | `/clubs` | Create a new club | Yes (`ADMIN`) |
| `GET` | `/clubs/:id` | Get club details by ID | No |
| `PATCH` | `/clubs/:id` | Update club information | Yes (`PRESIDENT` / `ADMIN`) |
| `DELETE` | `/clubs/:id` | Delete a club | Yes (`ADMIN`) |

---

## Local Setup & Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/K400000/Demo-Club-Backend.git](https://github.com/K400000/Demo-Club-Backend.git)
   cd Demo-Club-Backend

---

## What I Learned

* **Layered Architecture & Request Lifecycle:** Designed a modular layered monolith with a clear separation of concerns—flowing from `server.js` (entry point) $\rightarrow$ `app.js` (middleware pipeline) $\rightarrow$ `Routes` $\rightarrow$ `Middlewares` (Zod schema validation & RBAC) $\rightarrow$ `Controllers` $\rightarrow$ `Repositories`—backed by centralized error handling using custom error classes and `errorHandler.js`.
* **PostgreSQL & Prisma ORM:** Leveraged Prisma ORM to simplify complex SQL queries, prevent SQL injection via parameterized queries, manage atomic operations with `$transaction`, and connect to Supabase in the cloud using Transaction Pooling (`PgBouncer`).
* **Authentication & Security Hardening:** Implemented JWT authentication (Access & Refresh Tokens) with `HttpOnly` cookies to mitigate XSS attacks, enforced Role-Based Access Control (RBAC), secured HTTP headers with `Helmet`, restricted origins via `CORS`, and prevented brute-force/DDoS abuse using `Rate Limiting`.
* **In-Memory Caching with Redis:** Applied the Cache-Aside pattern with Upstash Redis to store frequently accessed data in memory, reducing redundant queries to PostgreSQL (`Cache HIT` / `Cache MISS`) and performing cache invalidation upon data mutations.
* **Structured Logging, Testing & CI/CD:** Implemented clean, cloud-friendly JSON logging with `Pino`, wrote automated integration tests using `Vitest` and `Supertest`, containerized the development environment with `Docker`, and built a CI pipeline via `GitHub Actions` (`ci.yml`) to verify code quality before deployment.
* **Cloud Deployment & Production Debugging:** Deployed the backend service to `Render`, integrated `Supabase` and `Upstash` securely via environment variables, and analyzed production logs to troubleshoot and resolve live runtime issues.
