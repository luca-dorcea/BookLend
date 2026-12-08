# Stage 11: AI log

## Tools
- Claude (Claude Code)

## Key requests
### 1. Accounts and login
- Asked: to continue the project with the Stage 11 guide.
- Got: `routes/auth.js` with register, login and `/me`; `middleware/auth.js` with `requireAuth`, placed before every `/books` route; in `routes/books.js` every query now filters by `req.user.id`. In the frontend, `api.js` sends the token with each request, `AuthContext.jsx` keeps the logged in user, `ProtectedRoute.jsx` guards the private pages, and there are two new pages, login and register. The header shows the user's name and "Ieșire".
- Changed or rejected: the `useAuth` hook is in its own file, `useAuth.js`, so ESLint has nothing to complain about. If the server is down when the page loads, the token is kept and an error is shown; only a 401 logs the user out. The demo accounts are Maria and Victor, because Ana is already a reader in the sample books.

## What I learned / what did not work
bcrypt puts a random salt in every hash, so the password cannot be searched for; `bcrypt.compare` is the only way to check it.
The token is signed, not encrypted: anyone can read it, but nobody can change the user id without `JWT_SECRET`.
Another user's book gets 404, not 403, so the answer does not even say that the book exists.
After "Ieșire", the next user was sent to the book the previous user had open, and got an error. React Router changed the page a moment after the user was cleared, so the guard remembered the old page. `useTransitions={false}` on `BrowserRouter` makes both changes at once.
