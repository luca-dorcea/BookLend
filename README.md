# BookLend

BookLend helps readers keep track of the books they lend to friends and family.
It shows who has each book, in what condition it left, and whether it has been returned.

## Data model

| Field     | Type         | Notes                                        |
| --------- | ------------ | -------------------------------------------- |
| title     | text         | required, max 100 chars                      |
| returned  | boolean      | toggled from the list, default false         |
| condition | fixed values | new, good, worn                              |
| category  | relation     | table `categories`: Ficțiune, Poezie, Non-ficțiune |
| user      | relation     | table `users`: the owner, read from the login token |
| borrower  | text         | optional, max 50 chars, who borrowed it      |
| reader    | relation     | table `users`: the account that Admin gave the book to |
| author    | text         | optional book detail                         |
| year      | number       | optional, year of first publication          |
| type      | text         | optional, kind of book: Roman, Nuvelă, Povestiri, Poezii… |
| genre     | text         | optional, e.g. Realist, Psihologic, Fantasy  |
| pages     | number       | optional, pages in the lender's edition      |
| publisher | text         | optional, publisher of the lender's edition  |
| summary   | text         | optional, 3–4 line plot summary              |

Sample data used across all stages:

1. Enigma Otiliei, active (lent), good, borrower Ana
2. Maitreyi, done (returned), new, borrower Mihai
3. Ion, active (lent), worn, borrower Ioana

From stage 5 the sample grows to 30 books: Romanian and world prose
(novels, novellas, short stories, sketches, a fairy tale, a memoir, a journal), including
The Hobbit and the three volumes of The Lord of the Rings. Romanian and English titles stay
in their language, others use the English title; all other text is Romanian.
From stage 6 to stage 8 the books lived in `frontend/db.json`, served by json-server.
From stage 9 they are served by our own Express API in `backend/`, at first from memory.
From stage 10 they live in MariaDB; `database/schema.sql` creates the tables and adds the 30 books.

## How to run

Docker Desktop has to be running. Once, from the repository root, copy the settings
(then change the passwords and `JWT_SECRET`; `DB_*` must be the same in both files):

```
cp .env.example .env
cp backend/.env.example backend/.env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # a value for JWT_SECRET
```

Then:

```
docker compose up -d                         # database, port 3306
cd backend && npm install && npm run dev     # terminal 1, port 3001
cd frontend && npm install && npm run dev    # terminal 2, port 5173
```

Open http://localhost:5173. The API answers on http://localhost:3001 (`/health` shows that it runs).
If port 3306 is taken by another database, change `DB_PORT` in both `.env` files.
`docker compose down` stops the database and keeps the data; `docker compose down -v` also deletes
the data, so the next start brings back the sample books and the demo accounts.
After pulling stage 11 over an older copy, run `docker compose down -v` once, because
`database/schema.sql` is read only when the database is empty.
The static mockup from stages 1 and 2 is in `mockup/`.

Online version, rebuilt by GitHub Actions on every push: https://luca-dorcea.github.io/BookLend/vizitator
It has no server behind it, so only the visitor page and "Despre" work there.
The mockup: https://luca-dorcea.github.io/BookLend/mockup/

## AI usage

| Tool   | Used for                                                          |
| ------ | ----------------------------------------------------------------- |
| Claude | drafting the README, HTML/CSS mockup (stage 1), data functions and console tests (stage 2), React app setup (stage 3), list components (stage 4), state, events, theme toggle, the two lists and book details (stage 5), loading data from a mock API (stage 6), the add form, validation and saving changes to the API (stage 7), routing, the detail page and CSS Modules (stage 8), the visual redesign, the Express backend (stage 9), the MariaDB schema, queries and editing (stage 10), accounts, login, two-step verification, the visitor page and the admin and reader roles (stage 11) |

Details per stage: see the `ai-log/` folder.

## Stage 2: data logic

Plain JavaScript, no DOM. `mockup/books.js` holds the array and the functions
that read and change it. Results are printed in the browser console (F12).

Functions: `listTitles`, `countLent`, `searchBooks` (title or borrower), `nextId`,
`addBook` (with validation), `toggleReturned`, `deleteBook`. None of them changes the list it receives.

## Stage 3: Vite and React project

The app now lives in `frontend/`, built with Vite. The data from stage 2
moved into the main component; the list is still printed raw.

## Stage 4: components

The list is rendered from the data, through two components:
- `BookList` receives the whole array and renders one card per item
- `BookCard` receives a single item through props and displays it

## Stage 5: local state and events

The list lives in React state. Marking a book as returned and deleting it work from the page,
and the counter in the header follows automatically. A button in the header switches
between light and dark mode. Changes are lost on refresh, which is what stage 6 and stage 10 fix.

The page has two lists side by side. "Biblioteca mea" holds every book, with a "Detalii"
section (summary, type, genre, year, pages, publisher); lent books get a library stamp.
"Împrumută" asks for the borrower and the condition, and the book joins "Cărți împrumutate".
Ticking "Returnată" there sends it back. Deleting asks for confirmation first.
Above both lists, "Tip", "Gen" and "Autor" filter the books; "Cărți împrumutate" also has a "Cititor" filter.

## Stage 6: data from a mock API

The books are served by json-server from `frontend/db.json`. The app fetches them on load
and shows a loading state and an error state.

```
npm run api  # terminal 1, http://localhost:3001
npm run dev  # terminal 2, http://localhost:5173
```

## Stage 7: form and validation

Books can be added from the page. The form is controlled and validated,
and every change (add, lend, return, delete) goes to the API before it shows up
in the list.

The form ("Adaugă o carte") sits on the left, under "Cărți împrumutate"; "Biblioteca mea" is on the right.
A new book with no reader goes on the shelf; with a reader it is lent straight away.
In the library, "Pe raft" is ticked for books on the shelf; unticking it marks the book as lent.
Deleting is immediate and a message at the bottom offers "Anulează" for a few seconds,
which puts the book back. `tw.json` in the repository root describes the data for the automatic checker.

## Stage 8: routing and detail page

Four pages behind React Router, inside one shared layout (header with the navigation, footer):
the library at `/`, a detail page for each book at `/books/:id`, an about page at `/despre`,
and a 404 page for any other address. A book's title in the list opens its detail page,
which asks the server for that one book and shows what does not fit in a row: the summary,
year, pages, publisher and genre. Component styles moved to CSS Modules (`*.module.css`
next to each component); `src/index.css` keeps only the color variables and the shared classes.

The look was also reworked before this stage: the shelf at the top draws one spine per book
from the data (a lent book leaves a gap with the reader's name), each row has a matching spine,
and three fonts are bundled with npm, so run `npm install` once after pulling.

## Stage 9: own backend with Express

json-server is gone. The API is an Express server in `backend/`, with REST routes
for the books, validation on the server, the right HTTP codes and CORS. The data is still
kept in memory and resets when the server restarts.

| Method | Route        | Answer                                      |
| ------ | ------------ | ------------------------------------------- |
| GET    | `/books`     | 200, every book                             |
| GET    | `/books/:id` | 200, one book; 404 if it does not exist     |
| POST   | `/books`     | 201, the new book; 400 if the data is wrong |
| PATCH  | `/books/:id` | 200, the changed book; 400 or 404           |
| DELETE | `/books/:id` | 204, no body; 404 if it does not exist      |

Every error has the same shape, `{ "error": "..." }`, and the page shows that text.
Checking the routes with curl (from Git Bash, with the server running):

```
curl -s -w ' -> %{http_code}\n' http://localhost:3001/books
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/books -H "Content-Type: application/json" -d '{"title":"Din curl","condition":"worn"}'
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/books -H "Content-Type: application/json" -d '{"title":""}'
curl -s -w ' -> %{http_code}\n' http://localhost:3001/books/999
curl -s -w ' -> %{http_code}\n' -X DELETE http://localhost:3001/books/31
```

## Stage 10: MariaDB and full CRUD

MariaDB runs in Docker. Data lives in three tables (`users`, `categories`, `books`), with foreign keys,
parameterized queries and a JOIN that brings the category name with every book.
Editing is done on the detail page, with the same form that adds a book.

```
cp .env.example .env
docker compose up -d
```

- `condition` is an ENUM (`new`, `good`, `worn`) and `returned` a BOOLEAN; deleting a user deletes
  their books, deleting a category leaves the books without one.
- `GET /categories` returns the categories for the select in the form. An unknown `category_id` gets 400.
- Deleting from the detail page goes back to the library, where "Anulează" can still bring the book back.
- Until stage 11 adds accounts, every book belongs to one demo user.

## Stage 11: authentication

Register and login with hashed passwords and JWT. Every book belongs to a user, and the user id
always comes from the token, never from the request body. Demo accounts, all with the password parola123:

| Account | Role | Sees |
| ------- | ---- | ---- |
| admin@booklend.local | admin | the library's 30 books; gives them to readers and takes them back |
| victor@booklend.local | reader | his own 3 books and the available ones |
| ana@, mihai@, ioana@, andrei@, elena@, radu@booklend.local | reader | the books Admin gave them and the available ones |

| Method | Route               | Answer                                                                   |
| ------ | ------------------- | ------------------------------------------------------------------------ |
| POST   | `/auth/register`    | 201, token and user; 400 if the data is wrong, 409 if the email is taken |
| POST   | `/auth/login`       | 200, token and user, or `mfaRequired` if a code is needed; 401 if wrong  |
| POST   | `/auth/logout`      | 204, deletes the cookie                                                  |
| GET    | `/auth/me`          | 200, the logged in user                                                  |
| POST   | `/auth/2fa/setup`   | 200, a new secret and its QR code                                        |
| POST   | `/auth/2fa/enable`  | 200 if the code is right, 400 if not                                     |
| POST   | `/auth/2fa/disable` | 200 if the code is right, 400 if not                                     |
| GET    | `/library`          | 200, the available books and the ones this account has from Admin        |
| GET    | `/readers`          | 200, the readers' names, only for Admin; 403 for anyone else             |

- **Session:** the JWT is kept in an `httpOnly` cookie, not in `localStorage`, so no script in the page
  can read it. `SameSite=Strict` keeps other sites from using it. A refresh keeps the session; "Ieșire" or
  an expired token closes it. With https, set `COOKIE_SECURE=true`. The token is also in the JSON answer,
  for curl (`Authorization: Bearer <token>`); the page does not use it.
- **Roles:** `users.rol` is `admin` or `cititor`; a new account is always `cititor`. Admin gives a book with
  "Împrumută", which saves the account in `books.reader_id`, and takes it back with "Returnată". `/books` has
  only the user's own books, for Admin too, so the books a reader adds stay private. The available books are
  Admin's books that are on the shelf; readers can see them, but only Admin can change them. A book that
  another reader has is not sent at all.
- **A reader's page:** the shelf at the top has the available books, with a paper slip in place of each book
  the reader has from Admin, then the reader's own books. "Împrumutate" lists the books from Admin together
  with the reader's own, "Date prietenilor" the own books lent to someone, and "Disponibile la împrumut" the
  books that Admin can still give.
- **Protected routes:** in `app.js` the `requireAuth` middleware comes before all the data routes, so
  they and any route added later answer 401 without a login. Only `/health`, register, login and logout are
  open. Another user's book gets 404, as if it did not exist.
- **Two-step verification (2FA):** optional, turned on from the account page (the user's name in the header).
  Google Authenticator or Microsoft Authenticator scans a QR code, then login asks for the password and the
  6-digit code. If the phone is lost: `UPDATE users SET totp_enabled = FALSE WHERE email = '...'`.
- **Passwords:** bcrypt, never SHA-256 or MD5. After 20 wrong passwords or codes, 15 minutes of waiting.
- **Visitors:** `/vizitator` shows a read-only sample library from `sampleBooks.js`, without asking the server
  for any books. The library, the detail pages and the account page are private: without an account they lead
  to `/login`, then back to the page that was asked for.
- The server does not start if `JWT_SECRET` is missing or shorter than 32 characters.

## Status

- [x] Stage 1: static mockup
- [x] Stage 2: data logic in JavaScript
- [x] Stage 3: Vite and React project
- [x] Stage 4: components rendered from data
- [x] Stage 5: local state and events
- [x] Stage 6: data from a mock API
- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [ ] Stage 12: Docker Compose

## Stage 1 checklist

| ID    | Requirement                                          | Where (permalink) | How to check |
| ----- | ---------------------------------------------------- | ----------------- | ------------ |
| S1-R1 | README: description, fields, sample data, how to run | [README.md#L1-L25](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/README.md#L1-L25) | read |
| S1-R2 | AI usage section                                     | [README.md#L27-L33](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/README.md#L27-L33) | read |
| S1-R3 | AI log for stage 1                                   | [ai-log/etapa-01.md](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/ai-log/etapa-01.md) | read |
| S1-R4 | header, form (text + select), 3 cards with own data  | [index.html#L10-L67](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/index.html#L10-L67) | open the page |
| S1-R5 | finished card looks different                        | [style.css#L157-L160 (.done)](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/style.css#L157-L160) | look at the Maitreyi card |
| S1-R6 | 2 columns on desktop, 1 under 700px                  | [style.css#L51-L59 (grid)](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/style.css#L51-L59), [style.css#L205-L207 (@media)](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/style.css#L205-L207) | resize < 700px |
| S1-R7 | visible focus, readable dark theme                   | [style.css#L187-L190 (focus)](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/style.css#L187-L190), [style.css#L192-L203 (dark)](https://github.com/luca-dorcea/BookLend/blob/9343cba4fa2daf31323be531dd91a9651a32bb8d/style.css#L192-L203) | Tab; dark mode |
| S1-R8 | commit "Stage 1" pushed                              | [commit 9343cba](https://github.com/luca-dorcea/BookLend/commit/9343cba4fa2daf31323be531dd91a9651a32bb8d) | commit history |

## Stage 2 checklist

| ID    | Requirement                                   | Where (permalink) | How to check |
| ----- | --------------------------------------------- | ----------------- | ------------ |
| S2-R1 | JS file linked, logs on page load             | [index.html#L70 (script)](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/index.html#L70) | open page, F12 |
| S2-R2 | 3+ items with id, name, state, tag            | [books.js#L1-L9](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/books.js#L1-L9) | read |
| S2-R3 | list, count, search, add, toggle, delete      | [books.js#L11-L67](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/books.js#L11-L67), [tests #L69-L92](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/books.js#L69-L92) | console output |
| S2-R4 | add rejects empty name and invalid tag        | [books.js#L30-L59 (addBook)](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/books.js#L30-L59), [tests #L88-L92](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/books.js#L88-L92) | Validare section, last 4 console lines |
| S2-R5 | original array unchanged after add            | [books.js#L78](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/books.js#L78) | "Originalul a rămas cu: 3 cărți" |
| S2-R6 | README Stage 2 section + AI log               | [README.md#L35-L41](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/README.md#L35-L41), [ai-log/etapa-02.md](https://github.com/luca-dorcea/BookLend/blob/fe97e73cf34e22c098039f79e6c22ffc13cc4384/ai-log/etapa-02.md) | read |
| S2-R7 | commit "Stage 2" pushed                       | [commit fe97e73](https://github.com/luca-dorcea/BookLend/commit/fe97e73cf34e22c098039f79e6c22ffc13cc4384) | commit history |

## Stage 3 checklist

| ID    | Requirement                              | Where (permalink) | How to check |
| ----- | ---------------------------------------- | ----------------- | ------------ |
| S3-R1 | npm run dev starts without errors        | [frontend/package.json#L6-L11 (scripts)](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/frontend/package.json#L6-L11) | npm install, npm run dev |
| S3-R2 | app name and counter computed from data  | [frontend/src/App.jsx#L8-L18](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/frontend/src/App.jsx#L8-L18) | edit data, save |
| S3-R3 | data from README, not from the example   | [frontend/src/App.jsx#L1-L5](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/frontend/src/App.jsx#L1-L5) | compare with README |
| S3-R4 | stage 1 styles reused                    | [frontend/src/App.css](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/frontend/src/App.css), [main.jsx#L3 (import)](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/frontend/src/main.jsx#L3) | look at the page |
| S3-R5 | node_modules ignored, build passes       | [frontend/.gitignore#L10-L11](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/frontend/.gitignore#L10-L11) | npm run build |
| S3-R6 | README Stage 3 section + AI log          | [README.md#L50-L53](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/README.md#L50-L53), [ai-log/etapa-03.md](https://github.com/luca-dorcea/BookLend/blob/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a/ai-log/etapa-03.md) | read |
| S3-R7 | commit "Stage 3" pushed                  | [commit 009fe8c](https://github.com/luca-dorcea/BookLend/commit/009fe8c79ee267e9289cebeacc900a8f2eb4ce0a) | commit history |

## Stage 4 checklist

| ID    | Requirement                              | Where (permalink) | How to check |
| ----- | ---------------------------------------- | ----------------- | ------------ |
| S4-R1 | 2+ components in src/components/         | [frontend/src/components/](https://github.com/luca-dorcea/BookLend/tree/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/frontend/src/components) | open folder |
| S4-R2 | card receives data through props         | [BookCard.jsx#L3-L13](https://github.com/luca-dorcea/BookLend/blob/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/frontend/src/components/BookCard.jsx#L3-L13) | read |
| S4-R3 | map + key={id}, no console warnings      | [BookList.jsx#L9-L13](https://github.com/luca-dorcea/BookLend/blob/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/frontend/src/components/BookList.jsx#L9-L13) | F12, Console |
| S4-R4 | message for empty list                   | [BookList.jsx#L4-L6](https://github.com/luca-dorcea/BookLend/blob/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/frontend/src/components/BookList.jsx#L4-L6) | set array to [] |
| S4-R5 | state changes the card look              | [BookCard.jsx#L5 (.done)](https://github.com/luca-dorcea/BookLend/blob/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/frontend/src/components/BookCard.jsx#L5), [#L13 (status)](https://github.com/luca-dorcea/BookLend/blob/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/frontend/src/components/BookCard.jsx#L13) | toggle a returned flag |
| S4-R6 | README Stage 4 section + AI log          | [README.md#L58-L62](https://github.com/luca-dorcea/BookLend/blob/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/README.md#L58-L62), [ai-log/etapa-04.md](https://github.com/luca-dorcea/BookLend/blob/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c/ai-log/etapa-04.md) | read |
| S4-R7 | commit "Stage 4" pushed                  | [commit dfd8a77](https://github.com/luca-dorcea/BookLend/commit/dfd8a77cbf50ad424c6bd3aa90daab1dd49fa73c) | commit history |

## Stage 5 checklist

| ID    | Requirement                                     | Where (permalink) | How to check |
| ----- | ----------------------------------------------- | ----------------- | ------------ |
| S5-R1 | list kept in useState, in App                   | [App.jsx#L15](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/App.jsx#L15) | read |
| S5-R2 | toggling changes state and card look            | [App.jsx#L18-L22](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/App.jsx#L18-L22), [BookCard.jsx#L5-L11](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/components/BookCard.jsx#L5-L11) | click a checkbox |
| S5-R3 | delete removes the item                         | [App.jsx#L24-L26](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/App.jsx#L24-L26), [BookCard.jsx#L22-L28](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/components/BookCard.jsx#L22-L28) | click Șterge |
| S5-R4 | header counter derived, not in state            | [App.jsx#L34](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/App.jsx#L34) | toggle, watch header |
| S5-R5 | immutable updates (no push, splice, assignment) | [App.jsx#L18-L26](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/App.jsx#L18-L26) | read |
| S5-R6 | light / dark toggle: state + data-theme on html | [App.jsx#L28-L45](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/App.jsx#L28-L45), [App.css#L193-L217](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/frontend/src/App.css#L193-L217) | click the button, both system themes |
| S5-R7 | no console warnings; README + AI log            | [README.md#L64-L68](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/README.md#L64-L68), [ai-log/etapa-05.md](https://github.com/luca-dorcea/BookLend/blob/7481eaad997d681b55f60977a509b334c257adc6/ai-log/etapa-05.md) | F12, Console |
| S5-R8 | commit "Stage 5" pushed                         | [commit 7481eaa](https://github.com/luca-dorcea/BookLend/commit/7481eaad997d681b55f60977a509b334c257adc6) | commit history |

## Stage 6 checklist

| ID    | Requirement                                | Where (permalink) | How to check |
| ----- | ------------------------------------------ | ----------------- | ------------ |
| S6-R1 | npm run api starts, route shows JSON       | [package.json#L10 (api)](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/package.json#L10), [db.json](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/db.json) | open localhost:3001/books |
| S6-R2 | data no longer in React code               | [App.jsx#L28 (useState([]))](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/src/App.jsx#L28), [#L40-L56 (useEffect)](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/src/App.jsx#L40-L56) | read |
| S6-R3 | loading message while waiting              | [App.jsx#L206](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/src/App.jsx#L206) | --delay 4000 |
| S6-R4 | error message when API is down             | [App.jsx#L207-L211](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/src/App.jsx#L207-L211) | stop npm run api, refresh |
| S6-R5 | fetch only in api.js, URL from env         | [api.js#L1-L9](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/src/api.js#L1-L9), [.env.example](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/frontend/.env.example) | search for fetch |
| S6-R6 | README Stage 6 section + AI log            | [README.md#L95-L103](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/README.md#L95-L103), [ai-log/etapa-06.md](https://github.com/luca-dorcea/BookLend/blob/cd00f0522e2ba1d6018dff4073153f489ba68801/ai-log/etapa-06.md) | read |
| S6-R7 | commit "Stage 6" pushed                    | [commit cd00f05](https://github.com/luca-dorcea/BookLend/commit/cd00f0522e2ba1d6018dff4073153f489ba68801) | commit history |

## Stage 7 checklist

| ID    | Requirement | Where (permalink) | How to check |
| ----- | ----------- | ----------------- | ------------ |
| S7-R1 | controlled form: value + onChange on every field | [BookForm.jsx#L14-L18 (state)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookForm.jsx#L14-L18), [#L70-L139 (fields)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookForm.jsx#L70-L139) | read |
| S7-R2 | empty title shows an error, nothing is sent | [BookForm.jsx#L23-L43 (validate)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookForm.jsx#L23-L43), [#L140-L144 (error)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookForm.jsx#L140-L144) | submit empty, watch Network |
| S7-R3 | added item shows in the list and survives refresh | [App.jsx#L66-L70 (handleAdd)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/App.jsx#L66-L70), [api.js#L18-L20 (createBook)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/api.js#L18-L20) | add, refresh |
| S7-R4 | toggle and delete survive refresh | [App.jsx#L72-L81 (handleToggle)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/App.jsx#L72-L81), [#L110-L121 (handleDelete)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/App.jsx#L110-L121), [api.js#L22-L31](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/api.js#L22-L31) | toggle/delete, refresh |
| S7-R5 | button disabled while sending, form cleared only on success | [BookForm.jsx#L46-L66](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookForm.jsx#L46-L66), [#L145-L147 (button)](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookForm.jsx#L145-L147) | --delay 3000; stop API and submit |
| S7-R6 | tw.json and the data-testid attributes from table 7.3 | [tw.json](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/tw.json), [BookCard.jsx#L15-L21](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookCard.jsx#L15-L21), [#L74-L89](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/frontend/src/components/BookCard.jsx#L74-L89) | querySelectorAll in the console |
| S7-R7 | README Stage 7 section + AI log | [README.md#L105-L115](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/README.md#L105-L115), [ai-log/etapa-07.md](https://github.com/luca-dorcea/BookLend/blob/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be/ai-log/etapa-07.md) | read |
| S7-R8 | commit "Stage 7" pushed | [commit 208dac2](https://github.com/luca-dorcea/BookLend/commit/208dac26bd2f9d3d9ac750ab3fc63b1d92ab95be) | commit history |

## Stage 8 checklist

| ID    | Requirement | Where (permalink) | How to check |
| ----- | ----------- | ----------------- | ------------ |
| S8-R1 | header navigation changes page without reload | [App.jsx#L10-L17](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/App.jsx#L10-L17), [Layout.jsx#L51-L62](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/components/Layout.jsx#L51-L62) | click links, watch Network |
| S8-R2 | click on an item opens its detail page | [BookCard.jsx#L17-L19](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/components/BookCard.jsx#L17-L19), [BookDetailPage.jsx](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/pages/BookDetailPage.jsx) | click a title |
| S8-R3 | refresh on the detail URL works; missing id shows an error | [BookDetailPage.jsx#L10-L34](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/pages/BookDetailPage.jsx#L10-L34), [#L46-L59](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/pages/BookDetailPage.jsx#L46-L59), [api.js#L18-L20](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/api.js#L18-L20) | refresh /books/1, open /books/999 |
| S8-R4 | unknown URL shows the app 404 page | [App.jsx#L15 (path="*")](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/App.jsx#L15), [NotFoundPage.jsx](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/pages/NotFoundPage.jsx) | open /ceva |
| S8-R5 | each component has its .module.css; index.css only shared styles | [src/components](https://github.com/luca-dorcea/BookLend/tree/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/components), [src/pages](https://github.com/luca-dorcea/BookLend/tree/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/pages), [index.css](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/index.css) | read |
| S8-R6 | data-testid attributes from tables 7.3 and 8.2; detail route `/<resource>/:id` | [Layout.jsx#L51](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/components/Layout.jsx#L51), [BookCard.jsx#L11-L54](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/components/BookCard.jsx#L11-L54), [BookDetailPage.jsx#L73-L84](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/pages/BookDetailPage.jsx#L73-L84), [NotFoundPage.jsx#L7](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/frontend/src/pages/NotFoundPage.jsx#L7), [tw.json](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/tw.json) | querySelector in the console |
| S8-R7 | README Stage 8 section + AI log | [README.md#L117-L128](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/README.md#L117-L128), [ai-log/etapa-08.md](https://github.com/luca-dorcea/BookLend/blob/f97ce62034ab10c44219d0e41e9b1d477e19a51c/ai-log/etapa-08.md) | read |
| S8-R8 | commit "Stage 8" pushed | [commit f97ce62](https://github.com/luca-dorcea/BookLend/commit/f97ce62034ab10c44219d0e41e9b1d477e19a51c) | commit history |

## Stage 9 checklist

| ID    | Requirement | Where (permalink) | How to check |
| ----- | ----------- | ----------------- | ------------ |
| S9-R1 | npm run dev in backend/ starts the API on 3001 | [backend/package.json#L7-L10](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/backend/package.json#L7-L10), [server.js#L3-L7](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/backend/src/server.js#L3-L7) | run it, open /health |
| S9-R2 | all five routes answer with the right codes | [routes/books.js#L10-L21 (findIndex)](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/backend/src/routes/books.js#L10-L21), [#L23-L59 (routes)](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/backend/src/routes/books.js#L23-L59) | curl commands from README |
| S9-R3 | invalid data returns 400 with a clear message | [validation.js#L18-L39](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/backend/src/validation.js#L18-L39), [routes/books.js#L33-L37](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/backend/src/routes/books.js#L33-L37) | POST with empty title |
| S9-R4 | React app works with json-server removed | [frontend/package.json#L6-L11](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/frontend/package.json#L6-L11), [api.js#L8-L11](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/frontend/src/api.js#L8-L11) | stop everything but backend |
| S9-R5 | no CORS errors in the browser console | [app.js#L7 (cors)](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/backend/src/app.js#L7) | open console |
| S9-R6 | README Stage 9 section + AI log | [README.md#L128-L151](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/README.md#L128-L151), [ai-log/etapa-09.md](https://github.com/luca-dorcea/BookLend/blob/63146b442b696997a957af57208cab90b7392fc1/ai-log/etapa-09.md) | read |
| S9-R7 | commit "Stage 9" pushed | [commit 63146b4](https://github.com/luca-dorcea/BookLend/commit/63146b442b696997a957af57208cab90b7392fc1) | commit history |

## Stage 10 checklist

| ID     | Requirement | Where (permalink) | How to check |
| ------ | ----------- | ----------------- | ------------ |
| S10-R1 | three tables with primary and foreign keys | [database/schema.sql#L12-L46](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/database/schema.sql#L12-L46) | read |
| S10-R2 | data survives server and container restart | [docker-compose.yml#L13-L14](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/docker-compose.yml#L13-L14) (volume) | restart, refresh |
| S10-R3 | list shows the category name via JOIN | [routes/books.js#L9-L15](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/backend/src/routes/books.js#L9-L15) (SELECT_BOOK), [BookCard.jsx#L26](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/frontend/src/components/BookCard.jsx#L26) | open the list |
| S10-R4 | add, edit, toggle, delete from the UI | [BookDetailPage.jsx#L44-L58](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/frontend/src/pages/BookDetailPage.jsx#L44-L58) (edit, delete), [LibraryPage.jsx#L76-L91](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/frontend/src/pages/LibraryPage.jsx#L76-L91) (add, toggle), [LibraryPage.jsx#L120-L131](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/frontend/src/pages/LibraryPage.jsx#L120-L131) (delete) | try each |
| S10-R5 | no SQL built from client values | [routes/books.js#L21-L77](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/backend/src/routes/books.js#L21-L77) (all queries use ?) | search for `${` in queries: only the fixed SELECT_BOOK |
| S10-R6 | .env not on GitHub, app user is not root | [.gitignore#L3](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/.gitignore#L3), [backend/.env.example#L5](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/backend/.env.example#L5) | repo file list |
| S10-R7 | compose up starts the DB, down -v resets it | [docker-compose.yml](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/docker-compose.yml) | run both |
| S10-R8 | README Stage 10 section + AI log | [README.md#L164-L179](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/README.md#L164-L179), [ai-log/etapa-10.md](https://github.com/luca-dorcea/BookLend/blob/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa/ai-log/etapa-10.md) | read |
| S10-R9 | commit "Stage 10" pushed | [commit 1f715a9](https://github.com/luca-dorcea/BookLend/commit/1f715a970ecbd5e95dee481ba4704d9e0a68cbaa) | commit history |

## Stage 11 checklist

| ID     | Requirement | Where (permalink) | How to check |
| ------ | ----------- | ----------------- | ------------ |
| S11-R1 | register creates an account; password stored only as a bcrypt hash | [routes/auth.js#L44-L77](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/routes/auth.js#L44-L77) | `SELECT parola_hash FROM users` |
| S11-R2 | wrong login returns 401 with a message that does not say what was wrong | [routes/auth.js#L79-L101](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/routes/auth.js#L79-L101) | wrong password, unknown email |
| S11-R3 | protected route returns 401 without token | [app.js#L24-L28](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/app.js#L24-L28), [middleware/auth.js#L5-L18](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/middleware/auth.js#L5-L18) | curl without header |
| S11-R4 | two users see different lists | [routes/books.js#L52-L55](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/routes/books.js#L52-L55) (req.user.id) | log in as Admin, then Victor |
| S11-R5 | another user's item gives 404 on read, update and delete | [routes/books.js#L21-L37](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/routes/books.js#L21-L37) (loadBook) | curl with Victor's token on `/books/1` |
| S11-R6 | user_id comes only from req.user.id | [routes/books.js#L68](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/routes/books.js#L68) (create), [routes/books.js#L83](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/routes/books.js#L83) (update), [routes/books.js#L90](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/routes/books.js#L90) (delete) | search for `DEMO_USER_ID`, `req.body.user_id`: no results |
| S11-R7 | refresh keeps the session, logout closes it | [AuthContext.jsx#L12-L41](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/frontend/src/auth/AuthContext.jsx#L12-L41), [session.js#L5-L22](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/backend/src/session.js#L5-L22) (httpOnly cookie) | refresh, then Ieșire |
| S11-R8 | README Stage 11 section + AI log | [README.md#L186-L232](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/README.md#L186-L232), [ai-log/etapa-11.md](https://github.com/luca-dorcea/BookLend/blob/121360e02ae259b4e74d0f40b57edbfe019cdc7d/ai-log/etapa-11.md) | read |
| S11-R9 | commit "Stage 11" pushed | [commit 5d03d7b](https://github.com/luca-dorcea/BookLend/commit/5d03d7ba547d63fd31b171a8b3597ffbdb472d1e), [commit c955378](https://github.com/luca-dorcea/BookLend/commit/c9553789a66c0c68938b854cb7cf77d338e3f328), [commit 121360e](https://github.com/luca-dorcea/BookLend/commit/121360e02ae259b4e74d0f40b57edbfe019cdc7d) | commit history |
