# TK‑Trades Landing (email ready)

This is a simple Node.js project that serves a professional landing page and sends "Get Started" form submissions to your email using Nodemailer.

## Quick start
1. Install Node.js LTS from https://nodejs.org/
2. Unzip the project and open a terminal in the folder.
3. Copy `.env.example` to `.env` and fill your SMTP credentials (e.g., Gmail with an App Password).
4. Install & run:
   ```bash
   npm install
   npm run dev
   ```
5. Visit http://localhost:3000

## Email setup (Gmail App Password)
- In your Google Account → Security → turn on 2‑Step Verification.
- Create an **App Password** (choose "Mail", device "Other").
- Put the 16‑char app password in `.env` as `SMTP_PASS`.
- Keep `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`.
- Set `SMTP_USER` to your Gmail address.
- Set `TARGET_EMAIL=tal14151@gmail.com` (already default).

## Deploy
- You can deploy to any Node host (Railway, Render, Fly.io, Heroku-like).
- Make sure to set the same environment variables there.
