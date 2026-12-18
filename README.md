# Artem Clava

A full-stack website for Artem Clava, showcasing bespoke wall murals, custom paintings, 3D relief artwork, GRC sculptures, facade art, and interior installations. The React frontend presents the studio's work and a contact/mural booking form; the Flask API validates submissions, saves enquiries, and optionally sends SMTP notifications.

## Features

- Responsive React portfolio with artwork gallery, services, process, and studio information
- General enquiry form with name, email, phone, service, and project message
- Dedicated wall-mural request flow with wall dimensions, project area, and preferred consultation date
- Server-side validation for enquiry and mural fields
- JSON enquiry storage with Docker named-volume persistence
- Optional SMTP email notifications
- Production Nginx/Flask deployment with Docker Compose

## Technology stack

- **Frontend:** React 18, Vite 5
- **Frontend server:** Nginx
- **Backend:** Python 3.12, Flask 3, Flask-CORS
- **Production API server:** Gunicorn
- **Deployment:** Docker Compose
- **Email:** SMTP with optional Docker Mailserver

## Project structure

```text
.
├── backend/
│   ├── app.py              # Flask routes and enquiry validation
│   ├── mailer.py           # SMTP notification delivery
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── public/artwork/     # Local portfolio images
│   ├── src/App.jsx         # Portfolio content and enquiry form
│   ├── src/styles.css
│   ├── nginx.conf          # Static hosting and /api reverse proxy
│   ├── package.json
│   └── Dockerfile
├── compose.yaml
├── .env.example
└── setup.sh
```

## Quick start with Docker

Docker and Docker Compose are the recommended deployment method.

```sh
cp .env.example .env
docker compose up --build -d
```

Open:

- Website: `http://localhost:8080`
- Health/API check: `http://localhost:8080/api/site`

The default web port is set by `WEB_PORT` in `.env`. The API is not published directly; Nginx proxies `/api/` requests to the `api` container.

Useful commands:

```sh
docker compose ps
docker compose logs -f frontend api
docker compose restart api
docker compose down
```

## Setup automation script

The repository includes `setup.sh` for common environment setup and Docker operations. Make the script executable once, then use the command you need:

```sh
chmod +x setup.sh
./setup.sh help
```

| Command | Purpose |
| --- | --- |
| `./setup.sh env` | Create a `.env` file and interactively collect a Gmail address and app password |
| `./setup.sh start` | Build and start the Docker Compose services |
| `./setup.sh status` | Show service status and print the localhost and local-network URLs |
| `./setup.sh logs` | Display frontend and API service logs |
| `./setup.sh backup` | Back up Docker Mailserver data and Let's Encrypt certificates |
| `./setup.sh stop` | Stop the Docker Compose services |
| `./setup.sh help` | Print the automation script command help |

Typical first-time setup:

```sh
chmod +x setup.sh
./setup.sh env
./setup.sh start
./setup.sh status
```

The `env` command configures the SMTP settings for Gmail using a Gmail app password, rather than a regular account password. Keep the generated `.env` private and do not commit it.

Example direct commands are also available:

```sh
docker compose up --build -d
docker compose ps
docker compose logs -f frontend api
docker compose --profile mail up --build -d
docker compose down
```

### Persistent enquiry data

Compose stores submitted enquiries in the named `enquiries` volume at `/data/enquiries.json` in the API container.

- `docker compose down` stops the services and preserves the volume.
- `docker compose down -v` removes the named volume and permanently deletes saved enquiries.

For a local non-Docker run, the API defaults to `backend/enquiries.json`.

## Local development

### Backend

Use Python 3.12 or a compatible Python 3 version.

```sh
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The API runs at `http://localhost:5000`.

### Frontend

```sh
cd frontend
npm ci
npm run dev
```

Vite runs at `http://localhost:5173`. During local development, configure Vite or run through the Docker Compose Nginx proxy. The frontend expects API requests at `/api/*`.

### Frontend build

```sh
cd frontend
npm run build
```

The production files are written to `frontend/dist/`.

## Configuration

Copy `.env.example` to `.env` and configure only the values you need.

| Variable | Default | Description |
| --- | --- | --- |
| `WEB_PORT` | `8080` | Host port for the Nginx frontend |
| `SMTP_HOST` | empty | SMTP server hostname; an empty value disables email notifications |
| `SMTP_PORT` | `465` | SMTP server port |
| `SMTP_USE_SSL` | `true` | Use implicit TLS/SMTP SSL |
| `SMTP_USE_TLS` | `false` | Use STARTTLS instead of implicit SSL |
| `SMTP_USERNAME` | empty | SMTP login username |
| `SMTP_PASSWORD` | empty | SMTP login password |
| `SMTP_FROM` | empty | Sender address |
| `ENQUIRY_RECIPIENT` | empty | Recipient for general enquiries |
| `MURAL_BOOKING_RECIPIENT` | empty | Recipient for mural requests; falls back to `ENQUIRY_RECIPIENT` |
| `MAIL_HOSTNAME` | `mail.example.com` | Hostname used by the optional Docker Mailserver |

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

### Docker Mailserver profile

The Compose file includes an optional Docker Mailserver profile. It requires a real mail hostname, valid certificates, DNS records, and appropriate firewall/network configuration.

```sh
docker compose --profile mail up --build -d
```

Before enabling it:

1. Set `MAIL_HOSTNAME` to a resolvable public mail hostname.
2. Add SPF, DKIM, DMARC, and reverse DNS records for production delivery.
3. Provide TLS certificates for the mail hostname under `/etc/letsencrypt`.
4. Set the SMTP variables above.
5. Create an authenticated mailbox:

```sh
docker compose exec mailserver setup email add notifications@example.com
```

Generate DKIM keys and publish the domain TXT record:

```sh
docker compose exec mailserver setup config dkim
docker compose logs -f mailserver
```

The mail service publishes port 465 and should be protected by firewall rules and strong credentials in production.

## Customising the website

- Update site copy and services in `backend/app.py`.
- Update featured project cards in `frontend/src/App.jsx`.
- Add or replace portfolio images in `frontend/public/artwork/`.
- Update visual styles in `frontend/src/styles.css`.
- Confirm image ownership or licensing before deployment.

## Troubleshooting

### Frontend loads but API requests fail

```sh
docker compose ps
docker compose logs -f api frontend
docker compose restart api
```

Confirm the `api` health check passes and that Nginx is proxying `/api/` to `api:5000`.

### Enquiry notification is not configured

Set `SMTP_HOST`, `SMTP_FROM`, and at least `ENQUIRY_RECIPIENT`. `MURAL_BOOKING_RECIPIENT` is optional and overrides `ENQUIRY_RECIPIENT` for mural requests.

### Enquiry notification fails

Check `SMTP_HOST`, `SMTP_PORT`, TLS settings, credentials, sender permissions, and recipient addresses. The API logs SMTP delivery failures while retaining the saved enquiry.

### Reset all Docker state

To stop the app and delete persisted enquiry data:

```sh
docker compose down -v
```
