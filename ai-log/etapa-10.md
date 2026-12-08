# Stage 10: AI log

## Tools
- Claude (Claude Code)

## Key requests
### 1. MariaDB and full CRUD
- Asked: to continue the project with the Stage 10 guide.
- Got: `docker-compose.yml` with MariaDB 11.4, a volume and a healthcheck; `database/schema.sql` with the tables `users`, `categories` and `books`, the foreign keys and the 30 books; `backend/src/db.js` with the connection pool; `server.js` checks the connection before it starts. `routes/books.js` now uses SQL: one SELECT with LEFT JOIN, reused by every route, and `?` for every value. `routes/categories.js` is new. In the frontend, `BookForm` gets its starting values and its save function through props, so it both adds and edits; the rows show the category; the detail page has "Editează" and "Șterge".
- Changed or rejected: the list stays ordered by id, not newest first, because the shelf shows the books in the order of their numbers. `condition` is a reserved word in SQL, so INSERT and UPDATE use `SET ?` with the validated object, and mysql2 quotes the column names itself. The detail page does not use the browser's confirm box: it deletes, returns to the library and offers "Anulează", like the list does. The category "Novel" from the first plan became "Ficțiune", because "Roman" is already a value of the type field. Connections use `timezone: "Z"`, otherwise the date a book was added was shown two hours early.

## What I learned / what did not work
With `?`, a title like `x'); DROP TABLE books; --` is saved as plain text; it never becomes part of the command.
MariaDB has no real boolean: `returned` comes back as 0 or 1, so `mapBook` turns it into true or false.
`schema.sql` runs only when the volume is empty; after changing it, the database needs `docker compose down -v` and `up -d`.
Port 3306 was already used by another project's database, so `DB_PORT` had to be changed in both `.env` files.
Values from a select are always text, so the category id is turned back into a number, or into null for "Fără categorie".
