# Artem Clava

A static React website for Artem Clava, showcasing bespoke wall murals, custom paintings, 3D relief artwork, GRC sculptures, facade art, and interior installations. There is no application backend or server-side form processing.

## Features

- Responsive portfolio with artwork gallery, services, process, and studio information
- General enquiry, mural booking, and internship forms with browser-native validation
- Forms prepare a message in the visitor's email app using `mailto:`; the visitor must review and send it
- Local portfolio artwork served with the website
- Docker Compose deployment as a single Nginx container

Form submissions are not sent or stored automatically. The studio receives a form only after the visitor sends the prepared email from their email app. Mural dates are requests and must be confirmed by the studio.

## Technology

- React 18 and Vite 5
- Nginx for static hosting
- Docker Compose for deployment

## Project structure

```text
.
├── frontend/
│   ├── public/artwork/     # Local portfolio images
│   ├── src/App.jsx         # Site content and client-side forms
│   ├── src/styles.css
│   ├── nginx.conf
│   ├── package.json
│   └── Dockerfile
├── compose.yaml
└── .env.example
```

## Run with Docker

Docker and Docker Compose are the recommended deployment method.

```sh
cp .env.example .env
docker compose up --build -d
```

Open the website at `http://localhost:8080`. Set `WEB_PORT` in `.env` to use a different host port.

Useful commands:

```sh
docker compose ps
docker compose logs -f frontend
docker compose down
```

## Local development

```sh
cd frontend
npm ci
npm run dev
```

Vite serves the site at `http://localhost:5173`. No API or backend service is required.

Build the static site with:

```sh
cd frontend
npm run build
```

Production files are written to `frontend/dist/`.

## Form behavior

The forms validate required fields and input limits in the browser, then prepare an email addressed to the studio. After selecting **Open email app**, the visitor must send the draft themselves. A configured email application is required; the site cannot confirm delivery.

Because this is a static frontend, it does not provide shared submission storage, automatic email delivery, or server-side validation. Do not put SMTP passwords or other private credentials in frontend code.

## Customizing the website

- Update site copy, services, contact address, and form behavior in `frontend/src/App.jsx`.
- Update featured project cards in `frontend/src/App.jsx`.
- Add or replace portfolio images in `frontend/public/artwork/`.
- Update visual styles in `frontend/src/styles.css`.
- Confirm image ownership or licensing before deployment.

## Troubleshooting

If **Open email app** does not open a compose window, configure a default email application or use the studio's email address directly: `artemclava0106@gmail.com`.
