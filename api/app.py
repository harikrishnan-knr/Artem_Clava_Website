import json
import math
import os
import re
import time
from datetime import date

from flask import Flask, abort, jsonify, request, send_from_directory
from werkzeug.exceptions import NotFound

from mailer import send_enquiry_email, send_internship_email

app = Flask(__name__, static_folder=None)
STATIC_DIR = os.path.join(os.path.dirname(__file__), "..", "dist")
STORE = os.environ.get("ENQUIRIES_FILE", os.path.join(os.path.dirname(__file__), "enquiries.json"))
INTERNSHIP_STORE = os.environ.get(
    "INTERNSHIPS_FILE", os.path.join(os.path.dirname(__file__), "internships.json")
)

SITE = {
    "name": "Artem Clava",
    "tagline": "Thoughtful interior design for inspired living spaces.",
    "about": "Bespoke interior design, made in Chennai for homes, studios and commercial spaces across India.",
    "stats": [
        {"value": "5+", "label": "Years of experience"},
        {"value": "75+", "label": "Interior projects"},
        {"value": "100+", "label": "Artworks"},
        {"value": "60K+", "label": "Sq. ft. covered"},
    ],
    "services": [
        {"id": "interior-design", "title": "Interior design", "text": "Thoughtful interiors planned around your space, taste and way of living."},
    ],
}


def load_records(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def save_record(path, record):
    rows = load_records(path)
    rows.append(record)
    with open(path, "w", encoding="utf-8") as file:
        json.dump(rows, file, indent=2)


@app.get("/api/site")
def site():
    return jsonify(SITE)


@app.post("/api/enquiries")
def enquiry():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    phone = str(data.get("phone", "")).strip()
    message = str(data.get("message", "")).strip()
    service = str(data.get("service", "")).strip()
    if not name or not message:
        return jsonify(error="Please enter your name and a short message."), 400
    if not phone or len(phone) > 20:
        return jsonify(error="Please enter a phone number of up to 20 characters."), 400
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        return jsonify(error="Please enter a valid email address."), 400

    booking = {}
    if service == "Wall murals":
        try:
            wall_width = float(data.get("wallWidth", ""))
            wall_height = float(data.get("wallHeight", ""))
            preferred_date = date.fromisoformat(str(data.get("preferredDate", "")).strip())
        except (TypeError, ValueError):
            return jsonify(error="Enter valid wall measurements and a preferred consultation date."), 400
        location = str(data.get("projectLocation", "")).strip()
        if (
            not math.isfinite(wall_width)
            or not math.isfinite(wall_height)
            or not (0.1 <= wall_width <= 1000)
            or not (0.1 <= wall_height <= 1000)
        ):
            return jsonify(error="Wall measurements must be between 0.1 and 1000 feet."), 400
        if not location or len(location) > 120:
            return jsonify(error="Enter a project city or area (up to 120 characters)."), 400
        if preferred_date < date.today():
            return jsonify(error="Choose today or a future consultation date."), 400
        booking = {
            "wall_width_ft": wall_width,
            "wall_height_ft": wall_height,
            "project_location": location,
            "preferred_date": preferred_date.isoformat(),
            "booking_status": "awaiting_confirmation",
        }

    record = {
        "name": name[:80],
        "email": email,
        "phone": phone,
        "service": service[:40],
        "message": message[:1000],
        "at": time.time(),
        **booking,
    }
    save_record(STORE, record)
    try:
        email_status = send_enquiry_email(record)
    except (OSError, ValueError, RuntimeError):
        app.logger.exception("Failed to send enquiry notification email.")
        return jsonify(
            ok=True,
            email_status="failed",
            email_message="Your enquiry was saved, but the studio email notification could not be sent.",
        ), 201
    return jsonify(ok=True, email_status=email_status), 201


@app.post("/api/internships")
def internship():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    phone = str(data.get("phone", "")).strip()
    discipline = str(data.get("discipline", "")).strip()
    portfolio = str(data.get("portfolio", "")).strip()
    availability = str(data.get("availability", "")).strip()
    message = str(data.get("message", "")).strip()

    if not name or len(name) > 80:
        return jsonify(error="Please enter your name (up to 80 characters)."), 400
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        return jsonify(error="Please enter a valid email address."), 400
    if not phone or len(phone) > 20:
        return jsonify(error="Please enter a phone number of up to 20 characters."), 400
    if not discipline or len(discipline) > 80:
        return jsonify(error="Please choose an area of interest."), 400
    if len(portfolio) > 300:
        return jsonify(error="The portfolio or resume link is too long."), 400
    if not availability or len(availability) > 120:
        return jsonify(error="Please enter your availability."), 400
    if not message or len(message) > 1000:
        return jsonify(error="Please tell us why you want to intern with Artem Clava."), 400

    record = {
        "name": name,
        "email": email,
        "phone": phone,
        "discipline": discipline,
        "portfolio": portfolio,
        "availability": availability,
        "message": message,
        "at": time.time(),
    }
    save_record(INTERNSHIP_STORE, record)
    try:
        email_status = send_internship_email(record)
    except (OSError, ValueError, RuntimeError):
        app.logger.exception("Failed to send internship notification email.")
        return jsonify(
            ok=True,
            email_status="failed",
            email_message="Your application was saved, but the studio email notification could not be sent.",
        ), 201
    return jsonify(ok=True, email_status=email_status), 201


@app.get("/", defaults={"path": ""})
@app.get("/<path:path>")
def frontend(path):
    if path == "api" or path.startswith("api/"):
        abort(404)
    if path:
        try:
            return send_from_directory(STATIC_DIR, path)
        except NotFound:
            pass
    return send_from_directory(STATIC_DIR, "index.html")
