# Artem Clava (React + Flask)

## Run locally

Backend: `cd backend && python -m venv venv && source venv/bin/activate && pip install -r requirements.txt && python app.py`

Frontend: `cd frontend && npm install && npm run dev` (http://localhost:5173; `/api` is proxied to Flask)

Enquiries and mural booking requests are saved to `backend/enquiries.json`. A phone number is required for every enquiry. Mural requests include wall dimensions, project area, and a preferred consultation date; dates remain pending until the studio confirms availability.

## Run with Docker Compose

Docker Compose builds a production frontend image (React served by Nginx) and a Flask API image. Nginx proxies `/api` requests to the `api` service; the API is not published directly to the host. Enquiry data is kept in the named `enquiries` volume.

```sh
cp .env.example .env
docker compose up --build -d
```

Open `http://localhost:8080` (or the port set by `WEB_PORT` in `.env`). Check service status and logs with `docker compose ps` and `docker compose logs -f frontend api`. Stop the services with `docker compose down`; this keeps saved enquiries in the volume. `docker compose down -v` also deletes that data.

The Docker Mailserver is an optional `mail` profile. The website and API run without SMTP credentials; in that state, enquiries are still saved but email notification is reported as not configured. Configure the mail domain and SMTP variables below before enabling the profile:

```sh
docker compose --profile mail up --build -d
```

## Production SMTP notifications

The Flask app sends notification messages through Docker Mailserver when the `mail` profile is enabled. The mail container accepts authenticated, TLS-encrypted SMTP submission on port 465 over the internal Compose network only; it is not configured as an open relay or as a public inbound mailbox server. It sends mail directly to recipient mail servers, so the deployment host must allow outbound TCP port 25. If the host blocks port 25, configure a reputable authenticated outbound relay in Docker Mailserver.

### Configure the mail domain

1. Choose a real mail hostname, such as `mail.example.com`, and set `MAIL_HOSTNAME` in a local `.env` copied from `.env.example`. The hostname must resolve to the public IP of the Docker host.
2. Set up DNS for the sending domain: publish an SPF record authorizing the server IP, a DKIM record (generated below), and a DMARC policy. Configure a matching reverse DNS/PTR record for the server IP where possible. These records and a reputable/static public IP are important for delivery; a running SMTP container alone does not ensure inbox placement.
3. Obtain a trusted TLS certificate for the mail hostname. With Certbot on the host, for example: `sudo certbot certonly --standalone -d mail.example.com`. The standalone HTTP challenge needs inbound port 80 to be reachable and free while issuing/renewing; use a DNS challenge if that is not possible. Docker Mailserver reads certificates from `/etc/letsencrypt`.
4. Copy `.env.example` to `.env` and set `MAIL_HOSTNAME`, `SMTP_HOST` (the same mail hostname), `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`, `ENQUIRY_RECIPIENT`, and optionally `MURAL_BOOKING_RECIPIENT`. Use a unique, strong mail account password, keep `.env` private, and never commit it.
5. Start the application and mail service with `docker compose --profile mail up --build -d`. The Compose network maps `SMTP_HOST` to the mail container; port 465 is not published to the host.
6. Create the authenticated sender account, entering the password configured above when prompted: `docker compose exec mailserver setup email add notifications@example.com`. Do this shortly after first startup; Docker Mailserver restarts if no account is provisioned during its initial startup window. Use the same address for `SMTP_USERNAME` and `SMTP_FROM`; sender spoof protection is enabled.
7. Generate DKIM keys with `docker compose exec mailserver setup config dkim`. Publish the contents of `docker-data/dms/config/opendkim/keys/<domain>/mail.txt` as the `mail._domainkey` TXT record for the sending domain, then recreate the service with `docker compose --profile mail up --force-recreate -d`.
8. The API uses implicit TLS on port `465` (`SMTP_USE_SSL=true`, `SMTP_USE_TLS=false`). Keep credentials in `.env` for Compose or in the deployment's secret/environment-variable manager; never commit them.

The app sends mural requests with the subject “New Wall mural Booking request - Artem Clava” and includes the wall size, location, consultation date, and client reply address. Without `SMTP_HOST`, requests are still stored but notifications are marked as not configured. If delivery fails, the request remains saved and the API reports the notification failure.

The mail service does not publish SMTP ports to the host and does not accept public inbound mail. Ensure outbound TCP 25 is allowed. Check its logs with `docker compose logs -f mailserver`.

**Credential hygiene:** SMTP credentials were previously embedded in backend source. Those defaults have been removed. Revoke/rotate the affected credential before deployment, even if it is no longer in the current source.

Edit copy and services in `backend/app.py`. Featured project details are configured in the `PROJECTS` array in `frontend/src/App.jsx`, and local artwork photos are stored in `frontend/public/artwork/`. Confirm each Pinterest image is owned or licensed for commercial use before launch.


cd /home/hari/ArtemClava/website/Artem_Clava
docker compose up --build -d

docker compose ps
docker compose logs -f


cd /home/hari/ArtemClava/website/Artem_Clava
docker compose up --build -d

docker compose up -d --force-recreate api
