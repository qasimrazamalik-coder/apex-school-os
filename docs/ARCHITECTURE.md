# Architecture

## Backend

Django REST Framework exposes resource-based API routes for academics, finance, communications, and users.

- `academics`: students, teachers, classes, subjects, attendance, exams, results, assignments, timetable, library, book issues, transport, dashboard, portal summaries, report cards
- `finance`: invoices, payments, PDF fee receipts
- `communications`: notices, notifications, and messages
- `users`: profiles, linked identities, audit logs, role signup, JWT session identity

Role permissions are enforced in the API through resource-aware DRF permission classes. Write operations create audit log entries.

Scalability improvements include indexed high-traffic fields, select-related querysets, API search and ordering, throttling, gzip compression, conditional GET middleware, and environment-driven PostgreSQL settings.

Local development uses SQLite. The model boundaries are designed so PostgreSQL can replace SQLite without changing the frontend.

## Frontend

Next.js App Router is used for page routing. Shared UI is organized into reusable components:

- `AppShell`: protected role-aware layout and navigation
- `ModulePage`: reusable CRUD table/form experience
- `AuthForm`: login/signup
- `PortalPage`: role-specific portal summary
- `DashboardClient`: animated analytics dashboard
- `CampusScene`: Three.js visual scene
- `WorkflowTools`: bulk attendance, monthly invoices, and bulk results
- `ThemeProvider` and `ThemeToggle`: adaptive light/dark/system theming with persistent preference

The UI uses CSS variables for theme tokens and a compatibility layer for existing utility classes so pages can adapt without duplicating every component.

## Upgrade Path

Recommended production upgrades:

- PostgreSQL database
- object storage for files
- provider-backed payments
- Django Channels with Redis for realtime notifications
- OpenCV service for face recognition
- QR attendance scanner flow
- CI pipeline for lint, build, and backend tests
