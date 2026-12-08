import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";
import styles from "./AuthForm.module.css";

const MAX_NAME = 100;
const MIN_PASSWORD = 8;

export default function RegisterPage() {
  const { user, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function validate() {
    if (name.trim() === "") return "Numele este obligatoriu.";
    if (!email.includes("@")) return "Email invalid.";
    if (password.length < MIN_PASSWORD) {
      return `Parola trebuie să aibă minimum ${MIN_PASSWORD} caractere.`;
    }
    if (password !== confirmation) return "Parolele nu coincid.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;
    setSending(true);
    try {
      await register(name.trim(), email, password);
    } catch (err) {
      setError(err.status ? `${err.message}.` : "Serverul nu răspunde. Încearcă din nou.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="sheet">
      <section className={`panel ${styles.wrap}`}>
        <h2>Cont nou</h2>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label>
            Nume
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_NAME}
              autoComplete="name"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </label>
          <label>
            Confirmă parola
            <input
              type="password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              autoComplete="new-password"
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={sending}>
            {sending ? "Se creează…" : "Creează cont"}
          </button>
        </form>
        <p className={styles.note}>
          Ai deja cont? <Link to="/login">Autentifică-te</Link>
        </p>
      </section>
    </div>
  );
}
