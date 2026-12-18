import json, math, os, re, time
from datetime import date
from flask import Flask, jsonify, request
from flask_cors import CORS
from mailer import send_enquiry_email

app = Flask(__name__)
CORS(app)
STORE = os.environ.get("ENQUIRIES_FILE", os.path.join(os.path.dirname(__file__), "enquiries.json"))

SITE = {
  "name": "Artem Clava",
  "tagline": "Luxury wall murals and art for inspired living spaces.",
  "about": "Bespoke wall murals, custom paintings, 3D relief artwork and interior installations, made in Chennai for homes, studios and commercial spaces across India.",
  "stats": [
    {"value": "5+", "label": "Years of experience"},
    {"value": "75+", "label": "Mural projects"},
    {"value": "100+", "label": "Artworks"},
    {"value": "60K+", "label": "Sq. ft. covered"},
  ],
  "services": [
    {"id": "murals", "title": "Wall murals", "text": "Hand-painted murals designed around your wall, light and furniture."},
    {"id": "paintings", "title": "Custom paintings", "text": "One-of-a-kind canvases made to your size, palette and story."},
    {"id": "relief", "title": "3D relief artwork", "text": "Sculpted, textured panels that change with the light through the day."},
    {"id": "grc", "title": "GRC sculptures", "text": "Durable glass-fibre reinforced concrete sculptures for interiors and exteriors."},
    {"id": "facade", "title": "Facade art", "text": "Large exterior artworks that give a building its identity."},
    {"id": "interiors", "title": "Interior installations", "text": "Art installations planned together with your interior design."},
  ],
}


@app.get("/api/site")
def site():
    return jsonify(SITE)

@app.post("/api/enquiries")
def enquiry():
    d = request.get_json(silent=True) or {}
    name, email = str(d.get("name", "")).strip(), str(d.get("email", "")).strip()
    phone = str(d.get("phone", "")).strip()
    msg = str(d.get("message", "")).strip()
    service = str(d.get("service", "")).strip()
    if not name or not msg:
        return jsonify(error="Please enter your name and a short message."), 400
    if not phone or len(phone) > 20:
        return jsonify(error="Please enter a phone number of up to 20 characters."), 400
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        return jsonify(error="Please enter a valid email address."), 400
    booking = {}
    if service == "Wall murals":
        try:
            wall_width = float(d.get("wallWidth", ""))
            wall_height = float(d.get("wallHeight", ""))
            preferred_date = date.fromisoformat(str(d.get("preferredDate", "")).strip())
        except (TypeError, ValueError):
            return jsonify(error="Enter valid wall measurements and a preferred consultation date."), 400
        location = str(d.get("projectLocation", "")).strip()
        if not math.isfinite(wall_width) or not math.isfinite(wall_height) or not (0.1 <= wall_width <= 1000) or not (0.1 <= wall_height <= 1000):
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
    rows = json.load(open(STORE)) if os.path.exists(STORE) else []
    record = dict(name=name[:80], email=email, phone=phone,
                  service=service[:40], message=msg[:1000], at=time.time())
    record.update(booking)
    rows.append(record)
    json.dump(rows, open(STORE, "w"), indent=2)
    try:
        email_status = send_enquiry_email(record)
    except (OSError, ValueError, RuntimeError) as error:
        app.logger.exception("Failed to send enquiry notification email.")
        return jsonify(
            ok=True,
            email_status="failed",
            email_message="Your enquiry was saved, but the studio email notification could not be sent.",
        ), 201
    return jsonify(ok=True, email_status=email_status), 201

if __name__ == "__main__":
    app.run(debug=True, port=5000)
