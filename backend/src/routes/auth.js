import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 100;
const MAX_EMAIL = 255;
const MIN_PASSWORD = 8;
const BCRYPT_COST = 10;

function createToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });
}

function publicUser(user) {
  return { id: user.id, nume: user.nume, email: user.email };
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
    const user = { id: result.insertId, nume, email };
    res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Există deja un cont cu acest email" });
    }
    throw err;
  }
});

router.post("/login", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.parola ?? "");

  const [rows] = await pool.query(
    "SELECT id, nume, email, parola_hash FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];
  const ok = user ? await bcrypt.compare(password, user.parola_hash) : false;
  if (!ok) {
    return res.status(401).json({ error: "Email sau parolă greșită" });
  }
  res.json({ token: createToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const [rows] = await pool.query("SELECT id, nume, email FROM users WHERE id = ?", [req.user.id]);
  if (rows.length === 0) {
    return res.status(401).json({ error: "Utilizatorul nu mai există" });
  }
  res.json(rows[0]);
});

export default router;
