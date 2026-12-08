import jwt from "jsonwebtoken";
import { getRole } from "../roles.js";
import { COOKIE_NAME } from "../session.js";

export function requireAuth(req, res, next) {
  const [type, headerToken] = (req.headers.authorization || "").split(" ");
  const token = type === "Bearer" ? headerToken : req.cookies[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: "Autentificare necesară" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: "Token invalid sau expirat" });
  }
}

export async function requireAdmin(req, res, next) {
  if ((await getRole(req.user.id)) !== "admin") {
    return res.status(403).json({ error: "Doar adminul are acces" });
  }
  next();
}
