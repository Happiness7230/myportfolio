"""
Local development server.

Run with:  python dev_server.py
Then open: http://localhost:5000

Serves the static site (index.html, css/, js/, data/) and handles
POST /api/contact using the same email_utils module the production
Vercel function uses, so you can test the whole flow locally first.

Set RESEND_API_KEY (and optionally TO_EMAIL / FROM_EMAIL) in your
environment or a .env file before testing the form — see README.md.
"""

import os
from flask import Flask, request, jsonify, send_from_directory

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # python-dotenv is optional; env vars can be set another way

from email_utils import send_contact_email, EmailError

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder=None)


@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(BASE_DIR, filename)


@app.route("/api/contact", methods=["POST"])
def contact():
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    email = (body.get("email") or "").strip()
    message = (body.get("message") or "").strip()

    if not name or not email or not message:
        return jsonify({"error": "Name, email, and message are all required."}), 400
    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(message) > 5000:
        return jsonify({"error": "Message is too long."}), 400

    try:
        send_contact_email(name, email, message)
    except EmailError as e:
        return jsonify({"error": str(e)}), 502

    return jsonify({"ok": True})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
