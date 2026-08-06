"""
Sends the contact-form email alert.

Uses the Resend HTTP API (https://resend.com) because it works reliably from
serverless functions (Vercel) where outbound SMTP ports are often blocked,
and it needs no domain setup to get started (Resend provides a shared
'onboarding@resend.dev' sender for testing/personal use).

Required environment variables:
  RESEND_API_KEY   - your Resend API key (https://resend.com/api-keys)
  TO_EMAIL         - the inbox that should receive contact-form alerts
                      (defaults to the portfolio owner's email below)
  FROM_EMAIL       - optional, the "from" address Resend sends as
                      (defaults to Resend's shared test sender)
"""

import os
import json
import urllib.request
import urllib.error

RESEND_API_URL = "https://api.resend.com/emails"
DEFAULT_TO_EMAIL = "obochihappiness180@gmail.com"
DEFAULT_FROM_EMAIL = "Portfolio Contact <onboarding@resend.dev>"


class EmailError(Exception):
    pass


def send_contact_email(name: str, email: str, message: str) -> None:
    api_key = os.environ.get("RESEND_API_KEY")
    if not api_key:
        raise EmailError(
            "RESEND_API_KEY is not set. Add it as an environment variable "
            "(see README.md) before the contact form can send email."
        )

    to_email = os.environ.get("TO_EMAIL", DEFAULT_TO_EMAIL)
    from_email = os.environ.get("FROM_EMAIL", DEFAULT_FROM_EMAIL)

    safe_name = _escape(name)
    safe_email = _escape(email)
    safe_message = _escape(message).replace("\n", "<br>")

    html = f"""
      <div style="font-family: sans-serif; font-size: 15px; color: #222;">
        <h2 style="margin-bottom:4px;">New portfolio message</h2>
        <p><strong>From:</strong> {safe_name} ({safe_email})</p>
        <hr>
        <p>{safe_message}</p>
      </div>
    """

    payload = {
        "from": from_email,
        "to": [to_email],
        "reply_to": email,
        "subject": f"Portfolio contact from {name}",
        "html": html,
    }

    req = urllib.request.Request(
        RESEND_API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            resp.read()
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="ignore")
        raise EmailError(f"Resend API error ({e.code}): {body}") from e
    except urllib.error.URLError as e:
        raise EmailError(f"Could not reach Resend API: {e.reason}") from e


def _escape(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )
