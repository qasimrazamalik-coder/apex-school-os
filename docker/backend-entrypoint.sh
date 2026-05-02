#!/bin/sh
set -e

python manage.py migrate --noinput
python manage.py collectstatic --noinput

if [ "${SEED_DEMO:-False}" = "True" ]; then
  python manage.py seed_demo
fi

exec "$@"
