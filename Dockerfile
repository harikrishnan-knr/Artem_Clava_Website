FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY api/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt \
    && addgroup --system app \
    && adduser --system --ingroup app app \
    && mkdir -p /data \
    && chown app:app /data

COPY --from=build --chown=app:app /app/dist ./dist
COPY --chown=app:app api/app.py api/mailer.py ./api/

ENV ENQUIRIES_FILE=/data/enquiries.json \
    INTERNSHIPS_FILE=/data/internships.json

USER app
EXPOSE 5000

CMD ["gunicorn", "--chdir", "api", "--bind=0.0.0.0:5000", "--workers=1", "--access-logfile=-", "--error-logfile=-", "app:app"]
