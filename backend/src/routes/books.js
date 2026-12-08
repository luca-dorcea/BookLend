import { Router } from "express";
import { pool } from "../db.js";
import { getRole } from "../roles.js";
import { parseId, validateBook } from "../validation.js";

const router = Router();

const SELECT_BOOK = `
  SELECT b.id, b.title, b.author, b.year, b.type, b.genre, b.pages, b.publisher,
         b.condition, b.returned, b.reader_id, COALESCE(r.nume, b.borrower) AS borrower,
         b.summary, b.category_id, c.nume AS category_name, b.created_at
  FROM books b
  LEFT JOIN categories c ON c.id = b.category_id
  LEFT JOIN users r ON r.id = b.reader_id
`;

function mapBook(row) {
  return { ...row, returned: Boolean(row.returned) };
}

async function getBook(id, userId) {
  const [rows] = await pool.query(`${SELECT_BOOK} WHERE b.id = ? AND b.user_id = ?`, [id, userId]);
  return rows.length > 0 ? mapBook(rows[0]) : null;
}

async function loadBook(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const book = await getBook(id, req.user.id);
  if (!book) {
    res.status(404).json({ error: "Cartea nu există" });
  }
  return book;
}

async function canGiveTo(readerId, req, res) {
  if (!readerId) return true;
  if ((await getRole(req.user.id)) !== "admin") {
    res.status(403).json({ error: "Doar adminul poate da o carte unui cont" });
    return false;
  }
  if ((await getRole(readerId)) !== "cititor") {
    res.status(400).json({ error: "Cititorul nu există" });
    return false;
  }
  return true;
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(`${SELECT_BOOK} WHERE b.user_id = ? ORDER BY b.id`, [req.user.id]);
  res.json(rows.map(mapBook));
});

router.get("/:id", async (req, res) => {
  const book = await loadBook(req, res);
  if (book) res.json(book);
});

router.post("/", async (req, res) => {
  const { errors, data } = validateBook(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  if (!(await canGiveTo(data.reader_id, req, res))) return;
  const [result] = await pool.query("INSERT INTO books SET ?", [{ ...data, user_id: req.user.id }]);
  res.status(201).json(await getBook(result.insertId, req.user.id));
});

router.patch("/:id", async (req, res) => {
  const book = await loadBook(req, res);
  if (!book) return;
  const { errors, data } = validateBook(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }
  if (!(await canGiveTo(data.reader_id, req, res))) return;
  await pool.query("UPDATE books SET ? WHERE id = ? AND user_id = ?", [data, book.id, req.user.id]);
  res.json(await getBook(book.id, req.user.id));
});

router.delete("/:id", async (req, res) => {
  const book = await loadBook(req, res);
  if (!book) return;
  await pool.query("DELETE FROM books WHERE id = ? AND user_id = ?", [book.id, req.user.id]);
  res.status(204).end();
});

export default router;
