# Stage 11: AI log

## Tools
- Claude (Claude Code)

## Key requests
### 1. Accounts and login
- Asked: to continue the project with the Stage 11 guide.
- Got: `routes/auth.js` with register, login and `/me`; `middleware/auth.js` with `requireAuth`, placed before every `/books` route; in `routes/books.js` every query now filters by `req.user.id`. In the frontend, `api.js` sends the token with each request, `AuthContext.jsx` keeps the logged in user, `ProtectedRoute.jsx` guards the private pages, and there are two new pages, login and register. The header shows the user's name and "Ieșire".
- Changed or rejected: the `useAuth` hook is in its own file, `useAuth.js`, so ESLint has nothing to complain about. If the server is down when the page loads, the token is kept and an error is shown; only a 401 logs the user out. The demo accounts are Maria and Victor, because Ana is already a reader in the sample books.

### 2. The professor's requirements
- Asked: to apply the list shown in class: a preview for visitors, 2FA, the JWT not in `localStorage`, every route protected.
- Got: `session.js` puts the token in an `httpOnly` cookie and deletes it at logout; `app.use(requireAuth)` stands before all the data routes, `/categories` included; `totp.js` and the `/auth/2fa` routes check codes from Google or Microsoft Authenticator; the account page shows the QR code; `/vizitator` shows a sample library that cannot be changed; `limitAttempts.js` stops someone who tries many passwords or codes.
- Changed or rejected: 2FA is optional, because the automatic checker logs in with only an email and a password. For the same reason the token is still in the JSON answer and the `Authorization` header still works. The visitor page uses books from a file, not from the server, so no data route had to stay open. Codes by SMS or email were left out, because they need an outside service.

## What I learned / what did not work
A script cannot read an `httpOnly` cookie, so the page cannot delete it either: logout has to be a request to the server.
The phone and the server never talk to each other: both compute the code from the same secret and the current time, so the code changes every 30 seconds.
bcrypt puts a random salt in every hash, so the password cannot be searched for; `bcrypt.compare` is the only way to check it.
The token is signed, not encrypted: anyone can read it, but nobody can change the user id without `JWT_SECRET`.
Another user's book gets 404, not 403, so the answer does not even say that the book exists.
After "Ieșire", the next user was sent to the book the previous user had open, and got an error. React Router changed the page a moment after the user was cleared, so the guard remembered the old page. `useTransitions={false}` on `BrowserRouter` makes both changes at once.
