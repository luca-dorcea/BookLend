import { Router } from "express";
import { pool } from "../db.js";
import { parseId, validateBook } from "../validation.js";

const router = Router();

const DEMO_USER_ID = 1;

const SELECT_BOOK = `
  SELECT b.id, b.title, b.author, b.year, b.type, b.genre, b.pages, b.publisher,
         b.condition, b.returned, b.borrower, b.summary, b.category_id,
         c.nume AS category_name, b.created_at
  FROM books b
  LEFT JOIN categories c ON c.id = b.category_id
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
  const book = await getBook(id, DEMO_USER_ID);
  if (!book) {
    res.status(404).json({ error: "Cartea nu există" });
  }
  return book;
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(`${SELECT_BOOK} WHERE b.user_id = ? ORDER BY b.id`, [DEMO_USER_ID]);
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
  const [result] = await pool.query("INSERT INTO books SET ?", [{ ...data, user_id: DEMO_USER_ID }]);
  res.status(201).json(await getBook(result.insertId, DEMO_USER_ID));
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
  await pool.query("UPDATE books SET ? WHERE id = ? AND user_id = ?", [data, book.id, DEMO_USER_ID]);
  res.json(await getBook(book.id, DEMO_USER_ID));
});

router.delete("/:id", async (req, res) => {
  const book = await loadBook(req, res);
  if (!book) return;
  await pool.query("DELETE FROM books WHERE id = ? AND user_id = ?", [book.id, DEMO_USER_ID]);
  res.status(204).end();
});

export default router;
