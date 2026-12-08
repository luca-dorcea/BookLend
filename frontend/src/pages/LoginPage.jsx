import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";
import CodeField from "../components/CodeField.jsx";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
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
    if (needsCode && code.trim() === "") {
      setError("Scrie codul din aplicația de autentificare.");
      return;
    }
    setError("");
    setSending(true);
    try {
      const { mfaRequired } = await login(email, password, code);
      setNeedsCode(mfaRequired);
    } catch (err) {
      setError(err.status ? `${err.message}.` : "Serverul nu răspunde. Încearcă din nou.");
      setCode("");
    } finally {
      setSending(false);
    }
  }

  function handleBack() {
    setNeedsCode(false);
    setCode("");
    setPassword("");
    setError("");
  }

  return (
    <div className="sheet">
      <section className={`panel ${styles.wrap}`}>
        <h2>{needsCode ? "Verificare în doi pași" : "Autentificare"}</h2>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {needsCode ? (
            <>
              <p>Deschide aplicația de autentificare de pe telefon și scrie codul pentru BookLend.</p>
              <CodeField value={code} onChange={setCode} autoFocus />
            </>
          ) : (
            <>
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
            </>
          )}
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
          {needsCode && (
            <button type="button" className="btn btn-secondary" onClick={handleBack}>
              Înapoi
            </button>
          )}
        </form>
        {!needsCode && (
          <>
            <p className={styles.note}>
              Nu ai cont? <Link to="/register">Creează unul</Link> sau{" "}
              <Link to="/vizitator">vezi site-ul ca vizitator</Link>.
            </p>
            <p className={styles.note}>Cont demo: maria@booklend.local / parola123</p>
          </>
        )}
      </section>
    </div>
  );
}
