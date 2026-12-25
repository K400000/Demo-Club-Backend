# Changelog

## [v1.0.0] - 2026-12-25
### Added
- Full-stack Club Management System (Vue 3 + TypeScript + Node.js + Express + PostgreSQL + Prisma)
- Authentication with JWT Access/Refresh Tokens via HttpOnly Cookies (`SameSite=None`, `Secure` in production)
- Full CRUD for clubs with dedicated detail view (`/clubs/:id`) and 404/invalid ID edge-case handling
- Search filtering with 350ms debounce and automatic reset to page 1
- Custom global toast notification composable, modal UX (`Escape`/backdrop close), and duplicate submit prevention
- Structured logging (`pino-http` with Request ID), `/health` endpoint, and Swagger UI (`/api-docs`)
- Production deployment (Vercel + Render + Supabase) with SPA rewrite (`vercel.json`)
- GitHub Actions CI workflows for automated build/check 