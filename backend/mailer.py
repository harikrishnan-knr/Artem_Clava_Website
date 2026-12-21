import os
import smtplib
import ssl
from email.message import EmailMessage


def send_enquiry_email(record):
    host = os.environ.get("SMTP_HOST", "").strip()
    if not host:
        return "not_configured"

    sender = os.environ.get("SMTP_FROM", "").strip()
    is_mural_booking = bool(record.get("booking_status"))
    recipient = os.environ.get("MURAL_BOOKING_RECIPIENT", "").strip() if is_mural_booking else ""
    recipient = recipient or os.environ.get("ENQUIRY_RECIPIENT", "").strip()
    if not sender or not recipient:
        raise ValueError("SMTP_FROM and an applicable enquiry recipient are required when SMTP_HOST is set.")

    try:
        port = int(os.environ.get("SMTP_PORT", "587"))
    except ValueError as error:
        raise ValueError("SMTP_PORT must be a valid port number.") from error
    use_ssl = os.environ.get("SMTP_USE_SSL", "false").strip().lower() in {"1", "true", "yes"}
    use_tls = os.environ.get("SMTP_USE_TLS", "true").strip().lower() in {"1", "true", "yes"}
    username = os.environ.get("SMTP_USERNAME", "")
    password = os.environ.get("SMTP_PASSWORD", "")
    if bool(username) != bool(password):
        raise ValueError("Set both SMTP_USERNAME and SMTP_PASSWORD, or leave both empty.")
    if use_ssl and use_tls:
        raise ValueError("Use either SMTP implicit SSL or STARTTLS, not both.")

    message = EmailMessage()
    message["Subject"] = (
        "New Wall mural Booking request - Artem Clava"
        if is_mural_booking
        else f"New Artem Clava enquiry: {record['service'] or 'General enquiry'}"
    )
    message["From"] = sender
    message["To"] = recipient
    message["Reply-To"] = record["email"]
    details = [
        f"Name: {record['name']}",
        f"Email: {record['email']}",
        f"Phone: {record['phone'] or 'Not provided'}",
        f"Service: {record['service'] or 'Not specified'}",
    ]
    if is_mural_booking:
        details.extend([
            f"Wall size: {record['wall_width_ft']:g} ft wide x {record['wall_height_ft']:g} ft high",
            f"Project area: {record['project_location']}",
            f"Preferred consultation date: {record['preferred_date']}",
            "Booking status: Awaiting studio confirmation",
        ])
    details.extend(["", "Project details:", record["message"]])
    message.set_content("\n".join(details))

    smtp_class = smtplib.SMTP_SSL if use_ssl else smtplib.SMTP
    context = ssl.create_default_context()
    try:
        with smtp_class(host, port, timeout=15, **({"context": context} if use_ssl else {})) as server:
            if use_tls:
                server.starttls(context=context)
            if username:
                server.login(username, password)
            server.send_message(message)
    except (OSError, smtplib.SMTPException) as error:
        raise RuntimeError("The SMTP server could not deliver the enquiry notification.") from error
    return "sent"


def send_internship_email(record):
    host = os.environ.get("SMTP_HOST", "").strip()
    if not host:
        return "not_configured"

    sender = os.environ.get("SMTP_FROM", "").strip()
    recipient = os.environ.get("ENQUIRY_RECIPIENT", "").strip()
    if not sender or not recipient:
        raise ValueError("SMTP_FROM and ENQUIRY_RECIPIENT are required when SMTP_HOST is set.")

    try:
        port = int(os.environ.get("SMTP_PORT", "587"))
    except ValueError as error:
        raise ValueError("SMTP_PORT must be a valid port number.") from error
    use_ssl = os.environ.get("SMTP_USE_SSL", "false").strip().lower() in {"1", "true", "yes"}
    use_tls = os.environ.get("SMTP_USE_TLS", "true").strip().lower() in {"1", "true", "yes"}
    username = os.environ.get("SMTP_USERNAME", "")
    password = os.environ.get("SMTP_PASSWORD", "")
    if bool(username) != bool(password):
        raise ValueError("Set both SMTP_USERNAME and SMTP_PASSWORD, or leave both empty.")
    if use_ssl and use_tls:
        raise ValueError("Use either SMTP implicit SSL or STARTTLS, not both.")

    message = EmailMessage()
    message["Subject"] = f"New Internship Application - {record['discipline']}"
    message["From"] = sender
    message["To"] = recipient
    message["Reply-To"] = record["email"]
    details = [
        f"Name: {record['name']}",
        f"Email: {record['email']}",
        f"Phone: {record['phone']}",
        f"Area of interest: {record['discipline']}",
        f"Portfolio / resume: {record['portfolio'] or 'Not provided'}",
        f"Availability: {record['availability']}",
        "",
        "Motivation:",
        record["message"],
    ]
    message.set_content("\n".join(details))

    smtp_class = smtplib.SMTP_SSL if use_ssl else smtplib.SMTP
    context = ssl.create_default_context()
    try:
        with smtp_class(host, port, timeout=15, **({"context": context} if use_ssl else {})) as server:
            if use_tls:
                server.starttls(context=context)
            if username:
                server.login(username, password)
            server.send_message(message)
    except (OSError, smtplib.SMTPException) as error:
        raise RuntimeError("The SMTP server could not deliver the internship notification.") from error
    return "sent"
