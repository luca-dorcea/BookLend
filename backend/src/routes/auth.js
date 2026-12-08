import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { limitAttempts } from "../middleware/limitAttempts.js";
import { endSession, startSession } from "../session.js";
import { isValidCode, newSecret, qrCode } from "../totp.js";

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 100;
const MAX_EMAIL = 255;
const MIN_PASSWORD = 8;
const BCRYPT_COST = 10;

function publicUser(user) {
  return {
    id: user.id,
    nume: user.nume,
    email: user.email,
    rol: user.rol,
    mfa: Boolean(user.totp_enabled),
  };
}

async function getUser(id) {
  const [rows] = await pool.query(
    "SELECT id, nume, email, rol, totp_secret, totp_enabled FROM users WHERE id = ?",
    [id]
  );
  return rows[0];
}

async function loadUser(req, res, next) {
  const user = await getUser(req.user.id);
  if (!user) {
    return res.status(401).json({ error: "Utilizatorul nu mai există" });
  }
  req.account = user;
  next();
}

router.post("/register", async (req, res) => {
  const nume = String(req.body?.nume ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.parola ?? "");

  if (nume === "") return res.status(400).json({ error: "Numele este obligatoriu" });
  if (nume.length > MAX_NAME) {
    return res.status(400).json({ error: `Numele poate avea cel mult ${MAX_NAME} de caractere` });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > MAX_EMAIL) {
    return res.status(400).json({ error: "Email invalid" });
  }
  if (password.length < MIN_PASSWORD) {
    return res.status(400).json({ error: `Parola trebuie să aibă minimum ${MIN_PASSWORD} caractere` });
  }
  if (bcrypt.truncates(password)) {
    return res.status(400).json({ error: "Parola este prea lungă" });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    const [result] = await pool.query(
      "INSERT INTO users (nume, email, parola_hash) VALUES (?, ?, ?)",
      [nume, email, passwordHash]
    );
    const user = { id: result.insertId, nume, email, rol: "cititor" };
    res.status(201).json({ token: startSession(res, user), user: publicUser(user) });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Există deja un cont cu acest email" });
    }
    throw err;
  }
});

router.post("/login", limitAttempts, async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.parola ?? "");

  const [rows] = await pool.query(
    "SELECT id, nume, email, rol, parola_hash, totp_secret, totp_enabled FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];
  const ok = user ? await bcrypt.compare(password, user.parola_hash) : false;
  if (!ok) {
    return res.status(401).json({ error: "Email sau parolă greșită" });
  }
  if (user.totp_enabled) {
    if (!req.body.cod) {
      return res.json({ mfaRequired: true });
    }
    if (!isValidCode(user.totp_secret, user.email, req.body.cod)) {
      return res.status(401).json({ error: "Cod greșit sau expirat" });
    }
  }
  res.json({ token: startSession(res, user), user: publicUser(user) });
});

router.post("/logout", (req, res) => {
  endSession(res);
  res.status(204).end();
});

router.use(requireAuth, loadUser);

router.get("/me", (req, res) => {
  res.json(publicUser(req.account));
});

router.post("/2fa/setup", async (req, res) => {
  const { id, email, totp_enabled } = req.account;
  if (totp_enabled) {
    return res.status(409).json({ error: "Verificarea în doi pași este deja activă" });
  }
  const secret = newSecret();
  await pool.query("UPDATE users SET totp_secret = ? WHERE id = ?", [secret, id]);
  res.json({ secret, qr: await qrCode(secret, email) });
});

router.post("/2fa/enable", limitAttempts, async (req, res) => {
  const { id, email, totp_secret, totp_enabled } = req.account;
  if (totp_enabled || !totp_secret) {
    return res.status(409).json({ error: "Pornește mai întâi configurarea" });
  }
  if (!isValidCode(totp_secret, email, req.body?.cod)) {
    return res.status(400).json({ error: "Cod greșit sau expirat" });
  }
  await pool.query("UPDATE users SET totp_enabled = TRUE WHERE id = ?", [id]);
  res.json(publicUser(await getUser(id)));
});

router.post("/2fa/disable", limitAttempts, async (req, res) => {
  const { id, email, totp_secret, totp_enabled } = req.account;
  if (!totp_enabled) {
    return res.status(409).json({ error: "Verificarea în doi pași nu este activă" });
  }
  if (!isValidCode(totp_secret, email, req.body?.cod)) {
    return res.status(400).json({ error: "Cod greșit sau expirat" });
  }
  await pool.query("UPDATE users SET totp_enabled = FALSE, totp_secret = NULL WHERE id = ?", [id]);
  res.json(publicUser(await getUser(id)));
});

export default router;
