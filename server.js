// server.js
import express from 'express';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (serve /public)
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    env: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    target: process.env.TARGET_EMAIL || null
  });
});

function createTransporter() {
  const host   = process.env.SMTP_HOST;
  const port   = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true';
  const user   = process.env.SMTP_USER;
  const pass   = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error('Missing SMTP config (.env): SMTP_HOST / SMTP_USER / SMTP_PASS');
  }
  return nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
}

app.post('/api/contact', async (req, res) => {
  const { fullName, email, country } = req.body || {};
  console.log('[POST]/api/contact payload:', req.body);

  if (!fullName || !email || !country) {
    return res.status(400).json({ ok: false, error: 'Missing fields' });
  }

  try {
    const transporter = createTransporter();

    // Optional verify (helps debug SMTP issues)
    await transporter.verify();

    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,                     // use your Gmail as From
      to: process.env.TARGET_EMAIL || 'tal14151@gmail.com',
      replyTo: `"${fullName}" <${email}>`,             // reply goes to the lead
      subject: 'New Get Started lead',
      text: `New lead:
Name: ${fullName}
Email: ${email}
Country: ${country}`,
      html: `<h2>New lead from TK-Trades</h2>
<p><b>Name:</b> ${fullName}</p>
<p><b>Email:</b> ${email}</p>
<p><b>Country:</b> ${country}</p>`
    });

    console.log('[MAIL] sent:', info.messageId);
    res.json({ ok: true, id: info.messageId });
  } catch (err) {
    console.error('[MAIL] error:', err?.message || err);
    res.status(500).json({ ok: false, error: err?.message || 'Email failed to send' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`TK-Trades landing running on http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
});
