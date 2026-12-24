# Artem Clava

A full-stack website for Artem Clava, showcasing bespoke wall murals, custom paintings, 3D relief artwork, GRC sculptures, facade art, and interior installations. The React frontend and Flask API are deployed together in one container; the API validates submissions, saves enquiries, and optionally sends SMTP notifications.

## Features

- Responsive React portfolio with artwork gallery, services, process, and studio information
- General enquiry form with name, email, phone, service, and project message
- Dedicated wall-mural request flow with wall dimensions, project area, and preferred consultation date
- Server-side validation for enquiry and mural fields
- JSON enquiry storage with Docker named-volume persistence
- Optional SMTP email notifications
- Production React/Flask deployment with Docker Compose

## Technology stack

- **Frontend:** React 18, Vite 5
- **Application server:** Python 3.12, Flask 3
- **Production API server:** Gunicorn
- **Deployment:** Docker Compose
- **Email:** Optional external SMTP notifications

## Project structure

```text
.
├── api/
│   ├── app.py              # Flask routes and enquiry validation
│   ├── mailer.py           # SMTP notification delivery
│   └── requirements.txt
├── public/artwork/         # Local portfolio images
├── src/App.jsx             # Portfolio content and enquiry form
├── src/styles.css
├── vite.config.js          # Local API proxy for development
├── package.json
├── Dockerfile
└── compose.yaml
```

## Quick start with Docker

Docker and Docker Compose are the recommended deployment method.

```sh
docker compose up --build -d
```

Configure optional SMTP notifications in `.env` before starting the services. Without SMTP settings, enquiries and internship applications are still saved.

Open:

- Website: `http://localhost:8080`
- Health/API check: `http://localhost:8080/api/site`

The default web port is set by `WEB_PORT` in `.env`. The frontend container serves both the website and its `/api/*` endpoints.

Useful commands:

```sh
docker compose ps
docker compose logs -f frontend
docker compose restart frontend
docker compose down
```

### Persistent enquiry data

Compose stores submitted enquiries and internship applications in the named `enquiries` volume at `/data` in the frontend container.

- `docker compose down` stops the services and preserves the volume.
- `docker compose down -v` removes the named volume and permanently deletes saved enquiries.

For a local non-Docker run, the API defaults to `api/enquiries.json`.

## Local development

### API

Use Python 3.12 or a compatible Python 3 version.

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r api/requirements.txt
gunicorn --chdir api --bind 127.0.0.1:5000 app:app
```

The API runs at `http://localhost:5000`.

### Frontend

```sh
npm ci
npm run dev
```

Vite runs at `http://localhost:5173` and proxies `/api/*` to the local Flask server.

### Frontend build

```sh
npm run build
```

The production files are written to `dist/`.

## Configuration

Add only the values you need to `.env`; Docker Compose reads this file automatically.

| Variable | Default | Description |
| --- | --- | --- |
| `WEB_PORT` | `8080` | Host port for the frontend and API |
| `SMTP_HOST` | empty | SMTP server hostname; an empty value disables email notifications |
| `SMTP_PORT` | `465` | SMTP server port |
| `SMTP_USE_SSL` | `true` | Use implicit TLS/SMTP SSL |
| `SMTP_USE_TLS` | `false` | Use STARTTLS instead of implicit SSL |
| `SMTP_USERNAME` | empty | SMTP login username |
| `SMTP_PASSWORD` | empty | SMTP login password |
| `SMTP_FROM` | empty | Sender address |
| `ENQUIRY_RECIPIENT` | empty | Recipient for general enquiries |
| `MURAL_BOOKING_RECIPIENT` | empty | Recipient for mural requests; falls back to `ENQUIRY_RECIPIENT` |

Keep `.env` private and do not commit credentials. A submitted enquiry is still saved if SMTP is not configured or email delivery fails.

## API

### `GET /api/site`

Returns the site name, tagline, about text, statistics, and service list.

### `POST /api/enquiries`

Creates a general enquiry or a mural booking request.

Required fields:

- `name`
- `email`
- `phone`
- `message`

Wall-mural submissions must additionally provide:

- `service` set to `Wall murals`
- `wallWidth` between 0.1 and 1000 feet
- `wallHeight` between 0.1 and 1000 feet
- `projectLocation`
- `preferredDate` set to today or a future date

Example mural request:

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "phone": "+91 98765 43210",
  "service": "Wall murals",
  "wallWidth": "12",
  "wallHeight": "8",
  "projectLocation": "Chennai",
  "preferredDate": "2027-01-20",
  "message": "A botanical mural for our living room."
}
```

The API returns `201` with `email_status` set to `sent`, `not_configured`, or `failed`.

## Optional SMTP email delivery

Set all required SMTP variables in `.env`, for example:

```dotenv
SMTP_HOST=smtp.example.com
SMTP_PORT=465
SMTP_USE_SSL=true
SMTP_USE_TLS=false
SMTP_USERNAME=notifications@example.com
SMTP_PASSWORD=replace-with-a-secret
SMTP_FROM=notifications@example.com
ENQUIRY_RECIPIENT=studio@example.com
MURAL_BOOKING_RECIPIENT=studio@example.com
```

Do not enable both `SMTP_USE_SSL=true` and `SMTP_USE_TLS=true`. The defaults use implicit TLS on port 465.

## Customising the website

- Update site copy and services in `api/app.py`.
- Update featured project cards in `src/App.jsx`.
- Add or replace portfolio images in `public/artwork/`.
- Update visual styles in `src/styles.css`.
- Confirm image ownership or licensing before deployment.

## Troubleshooting

### Frontend loads but API requests fail

```sh
docker compose ps
docker compose logs -f frontend
docker compose restart frontend
```

Confirm the frontend container health check passes; its Flask app serves both the website and API.

### Enquiry notification is not configured

Set `SMTP_HOST`, `SMTP_FROM`, and at least `ENQUIRY_RECIPIENT`. `MURAL_BOOKING_RECIPIENT` is optional and overrides `ENQUIRY_RECIPIENT` for mural requests.

### Enquiry notification fails

Check `SMTP_HOST`, `SMTP_PORT`, TLS settings, credentials, sender permissions, and recipient addresses. The frontend container logs SMTP delivery failures while retaining the saved enquiry.

### Reset all Docker state

To stop the app and delete persisted enquiry data:

```sh
docker compose down -v
```
