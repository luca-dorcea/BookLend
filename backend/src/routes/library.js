import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

const SELECT_LIBRARY = `
  SELECT b.id, b.title, b.author, b.type, b.genre, b.pages, b.condition, b.returned,
         c.nume AS category_name, IF(b.returned, NULL, r.nume) AS borrower
  FROM books b
  JOIN users o ON o.id = b.user_id AND o.rol = 'admin'
  LEFT JOIN users r ON r.id = b.reader_id
  LEFT JOIN categories c ON c.id = b.category_id
  WHERE b.returned = TRUE OR b.reader_id = ?
  ORDER BY b.id
`;

function mapLibraryBook(row) {
  return { ...row, returned: Boolean(row.returned), received: !row.returned };
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(SELECT_LIBRARY, [req.user.id]);
  res.json(rows.map(mapLibraryBook));
});

export default router;
