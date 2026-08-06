"""
Vercel serverless function: POST /api/contact

Vercel auto-detects any Python file under /api as a serverless function using
the BaseHTTPRequestHandler interface below. No extra routing config needed.
"""

import json
import sys
import os
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from email_utils import send_contact_email, EmailError  # noqa: E402


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length else b""

        try:
            body = json.loads(raw or b"{}")
        except json.JSONDecodeError:
            self._send_json(400, {"error": "Invalid JSON body."})
            return

        name = (body.get("name") or "").strip()
        email = (body.get("email") or "").strip()
        message = (body.get("message") or "").strip()

        if not name or not email or not message:
            self._send_json(400, {"error": "Name, email, and message are all required."})
            return
        if "@" not in email or "." not in email.split("@")[-1]:
            self._send_json(400, {"error": "Please enter a valid email address."})
            return
        if len(message) > 5000:
            self._send_json(400, {"error": "Message is too long."})
            return

        try:
            send_contact_email(name, email, message)
        except EmailError as e:
            self._send_json(502, {"error": str(e)})
            return

        self._send_json(200, {"ok": True})

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors_headers()
        self.end_headers()

    def _send_json(self, status, payload):
        self.send_response(status)
        self._cors_headers()
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode("utf-8"))

    def _cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
