# Obochi Happiness Adah — Portfolio

A personal portfolio site: plain HTML/CSS/JavaScript on the front end, with
a small Python backend that emails you whenever someone submits the contact
form.

```
portfolio/
├── index.html          Home
├── about.html           About
├── work.html            Work / experience / projects
├── contact.html          Contact form
├── css/style.css        All styling (one file, uses CSS variables)
├── js/main.js            All page behavior — reads data/content.json
├── data/content.json     ← EDIT THIS to update your portfolio's content
├── email_utils.py       Shared "send an email" logic (used by both servers below)
├── api/contact.py        Production contact-form endpoint (Vercel serverless function)
├── dev_server.py         Local test server (Flask) — same endpoint, runs on your machine
├── requirements.txt
├── .env.example
└── vercel.json
```

## Updating your portfolio over time

You almost never need to touch the HTML or JS. All of your content — bio,
skills, work experience, projects, resume link, social links — lives in
**`data/content.json`**. Open it, edit the text/arrays, save, and refresh the
page (or redeploy). For example, to add a new job, add a new object to the
`"experience"` array; to add a new skill badge, add an entry to `"skills"`.

If you ever do want to change the page structure or design, `css/style.css`
uses CSS custom properties at the top (`:root { --pink: ...; --purple: ...; }`)
so you can retheme the whole site by changing a handful of values.

## 1. Running it locally

You'll need Python 3.9+ installed.

```bash
cd portfolio
pip install -r requirements.txt
cp .env.example .env      # then edit .env and add your Resend API key
python dev_server.py
```

Open **http://localhost:5000** — the whole site, including the contact form,
works exactly as it will in production.

## 2. Setting up email alerts (Resend)

The contact form sends mail through [Resend](https://resend.com), an email
API that works reliably from serverless functions (regular SMTP is often
blocked on platforms like Vercel).

1. Create a free Resend account.
2. Go to **API Keys** → create a key → copy it.
3. Put it in `.env` locally as `RESEND_API_KEY=...`, and set `TO_EMAIL` to
   whichever inbox should receive alerts (defaults to your Gmail from the
   screenshots).
4. That's it for testing — Resend's shared `onboarding@resend.dev` sender
   works out of the box, no domain setup required. If you later want emails
   to come "from" your own domain, verify it in Resend and set `FROM_EMAIL`.

**Prefer plain Gmail SMTP instead?** It's possible to swap `email_utils.py`
to use Python's built-in `smtplib` with a
[Gmail App Password](https://support.google.com/accounts/answer/185833), but
many hosts (including Vercel) block outbound SMTP ports, so it's not
guaranteed to work once deployed — Resend is the safer default. Happy to
write the SMTP version too if you're hosting the backend somewhere that
allows it (e.g. a VPS or Render).

## 3. Deploying (Vercel)

This matches how the original site (`maameyaa.vercel.app`) is hosted.

1. Push this folder to a GitHub repo.
2. In Vercel: **Add New Project** → import the repo. Vercel will detect the
   static files automatically and the `api/contact.py` file as a serverless
   function — no build step needed.
3. In **Project Settings → Environment Variables**, add:
   - `RESEND_API_KEY`
   - `TO_EMAIL`
   - `FROM_EMAIL` (optional)
4. Deploy. Your contact form will now hit `https://yourdomain/api/contact`
   automatically (the JS already calls a relative `/api/contact` path).

## 4. Adding your resume

Drop a `resume.pdf` file into the project root (same folder as
`index.html`). The "Download Resume" buttons already point at
`resume.pdf` via `content.json` (`profile.resumeUrl`) — change that value if
you name the file differently or host it elsewhere.

## Notes on the design

The dark background, pink-to-purple gradient accent, monospace section
labels, terminal mockup, and card styling are all built from scratch in
`css/style.css` to match your reference screenshots. The home-page terminal
is a small interactive toy — type `help` into it to see the available
commands.
