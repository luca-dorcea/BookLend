import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const destination = location.state?.from?.pathname || "/";

  if (user) return <Navigate to={destination} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (email.trim() === "" || password === "") {
      setError("Completează emailul și parola.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.status ? `${err.message}.` : "Serverul nu răspunde. Încearcă din nou.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="sheet">
      <section className={`panel ${styles.wrap}`}>
        <h2>Autentificare</h2>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              data-testid="login-email"
            />
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              data-testid="login-password"
            />
          </label>
          {error && (
            <p className="error" role="alert" data-testid="login-error">
              {error}
            </p>
          )}
          <button
            type="submit"
            className={`btn btn-primary ${styles.submit}`}
            disabled={sending}
            data-testid="login-submit"
          >
            {sending ? "Se verifică…" : "Intră în cont"}
          </button>
        </form>
        <p className={styles.note}>
          Nu ai cont? <Link to="/register">Creează unul</Link>
        </p>
        <p className={styles.note}>Cont demo: maria@booklend.local / parola123</p>
      </section>
    </div>
  );
}
