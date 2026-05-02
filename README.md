# Apex School OS

Production-minded full-stack school management platform built with **Django REST Framework** and **Next.js TypeScript**. It includes role-based portals, CRUD modules, analytics, workflows, PDF reports, dark mode, deployment assets, Docker support, and CI.

## Highlights

- **Backend:** Django, Django REST Framework, Simple JWT, Gunicorn, WhiteNoise
- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Three.js, Recharts
- **Database:** SQLite for local development, PostgreSQL-ready for production
- **Auth:** JWT login/signup, role-aware navigation, backend-enforced permissions
- **UI:** responsive dashboard, adaptive light/dark/system theme, mobile sidebar, animated interactions
- **Production:** standalone Next.js build, Gunicorn backend, production Dockerfiles, CI workflow, env templates

## Feature Set

- Admin, teacher, student, and parent portals
- Students, teachers, classes, subjects, attendance, exams, results, assignments
- Finance invoices, payments, PDF fee receipts
- Library, book issues, transport routes
- Notices, messages, notifications
- Timetable with class/teacher clash-prevention constraints
- Audit logs for create/update/delete operations
- Bulk workflows:
  - mark class attendance
  - generate monthly invoices
  - enter exam results in bulk
- Smart dropdown selectors for related records
- Search, ordering, pagination, CSV export, and delete confirmation
- Dashboard analytics with charts and a Three.js campus scene
- Integration-ready placeholders for payments, QR attendance, face recognition, realtime alerts, SMS/WhatsApp

## Project Structure

```txt
.
├── backend/
│   ├── academics/
│   ├── communications/
│   ├── finance/
│   ├── users/
│   └── config/
├── frontend/
│   ├── app/
│   ├── components/
│   └── lib/
├── docker/
├── docs/
├── docker-compose.yml
├── docker-compose.prod.yml
└── README.md
```

## Local Development

### Backend

```powershell
cd backend
..\.venv\Scripts\python manage.py migrate
..\.venv\Scripts\python manage.py seed_demo
..\.venv\Scripts\python manage.py runserver 127.0.0.1:8000
```

### Frontend

```powershell
cd frontend
npm run dev
```

Open:

```txt
http://localhost:3000
```

Demo admin:

```txt
username: admin
password: admin12345
```

## Production Build

### Frontend

```powershell
cd frontend
npm run build
npm run start
```

Next.js is configured with:

```txt
output: standalone
```

For the standalone production server:

```powershell
cd frontend
npm run build
npm run start:standalone
```

### Backend

```powershell
cd backend
..\.venv\Scripts\python manage.py collectstatic --noinput
..\.venv\Scripts\python manage.py migrate
gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

On Windows, use Docker/Linux for Gunicorn production serving.

## Production Docker

Create `backend/.env.production` from `backend/.env.production.example`, then run:

```powershell
docker compose -f docker-compose.prod.yml --env-file backend/.env.production up --build
```

Production containers:

- `backend`: Django + Gunicorn + WhiteNoise
- `frontend`: Next.js standalone server
- `db`: PostgreSQL

## Environment

Backend production variables:

```txt
SECRET_KEY=long-random-production-secret
DEBUG=False
ALLOWED_HOSTS=your-backend-domain.com
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com
CSRF_TRUSTED_ORIGINS=https://your-backend-domain.com,https://your-frontend-domain.com
DB_ENGINE=postgres
DB_NAME=school_os
DB_USER=school_os_user
DB_PASSWORD=strong-password
DB_HOST=db
DB_PORT=5432
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True
SECURE_SSL_REDIRECT=True
```

Frontend production variable:

```txt
NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api
```

## Main Routes

```txt
/
/login
/signup
/students
/teachers
/classes
/subjects
/attendance
/exams
/results
/assignments
/timetable
/workflows
/finance
/payments
/library
/book-issues
/transport
/notices
/messages
/notifications
/audit-logs
/admin-portal
/teacher-portal
/student-portal
/parent-portal
/settings
```

## Useful API Endpoints

```txt
/api/health/
/api/dashboard/
/api/portal-summary/
/api/auth/token/
/api/auth/me/
/api/students/
/api/fees/1/receipt/
/api/students/1/report_card/
/api/attendance/bulk_mark/
/api/results/bulk_enter/
/api/fees/generate_monthly/
```

## Verification

```powershell
cd backend
..\.venv\Scripts\python manage.py test
..\.venv\Scripts\python manage.py check

cd ..\frontend
npm run lint
npm run build
```

## CI/CD

GitHub Actions workflow:

```txt
.github/workflows/ci.yml
```

It runs:

- backend dependency install
- migration check
- Django production check
- backend tests
- frontend install
- frontend lint
- frontend production build

## Deployment Notes

Detailed deployment guide:

[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

Architecture guide:

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Production Checklist

- Set `DEBUG=False`
- Use PostgreSQL
- Use HTTPS
- Set strong `SECRET_KEY`
- Configure `ALLOWED_HOSTS`
- Configure `CORS_ALLOWED_ORIGINS`
- Configure `CSRF_TRUSTED_ORIGINS`
- Change default admin password
- Run migrations
- Run `collectstatic`
- Confirm `/api/health/`
- Confirm frontend points to production backend
- Set up backups for database/media

## Status

This repository is now structured as a professional full-stack project with production build files, Docker deployment assets, CI, docs, and a scalable app foundation. External services such as SMS, WhatsApp, online payments, realtime Redis sockets, and camera face recognition still require provider credentials or hardware to become live integrations.
