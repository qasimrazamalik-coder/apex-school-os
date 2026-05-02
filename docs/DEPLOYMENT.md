# Production Deployment

This project includes production-ready build assets for a two-service deployment:

- Django REST API served by Gunicorn
- Next.js standalone frontend served by Node
- PostgreSQL database
- WhiteNoise for compressed Django static files

## 1. Prepare Environment Files

Create `backend/.env.production` from `backend/.env.production.example`.

Minimum required values:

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
```

Create `frontend/.env.production` from `frontend/.env.production.example`.

```txt
NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api
```

## 2. Build And Run With Docker

```powershell
docker compose -f docker-compose.prod.yml --env-file backend/.env.production up --build
```

The backend container automatically runs:

```txt
python manage.py migrate --noinput
python manage.py collectstatic --noinput
gunicorn config.wsgi:application
```

## 3. Health Checks

```txt
https://your-backend-domain.com/api/health/
https://your-frontend-domain.com
```

## 4. Recommended Hosting

Good beginner-friendly options:

- Frontend: Vercel, Netlify, Render, Railway, VPS Docker
- Backend: Render, Railway, Fly.io, VPS Docker
- Database: Neon, Supabase, Render PostgreSQL, Railway PostgreSQL

## 5. Production Checklist

- `DEBUG=False`
- strong `SECRET_KEY`
- PostgreSQL configured
- HTTPS enabled
- correct `ALLOWED_HOSTS`
- correct `CORS_ALLOWED_ORIGINS`
- correct `CSRF_TRUSTED_ORIGINS`
- secure cookies enabled
- media storage plan selected
- admin password changed
- CI passing
