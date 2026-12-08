import { pool } from "./db.js";

export async function getRole(userId) {
  const [rows] = await pool.query("SELECT rol FROM users WHERE id = ?", [userId]);
  return rows[0]?.rol;
}
