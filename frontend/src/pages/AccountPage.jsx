import { useState } from "react";
import { disableMfa, enableMfa, setupMfa } from "../api.js";
import { useAuth } from "../auth/useAuth.js";
import CodeField from "../components/CodeField.jsx";
import styles from "./AuthForm.module.css";

export default function AccountPage() {
  const { user, setUser } = useAuth();
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function run(action) {
    setError("");
    setSending(true);
    try {
      await action();
    } catch (err) {
      setError(err.status ? `${err.message}.` : "Serverul nu răspunde. Încearcă din nou.");
    } finally {
      setCode("");
      setSending(false);
    }
  }

  function handleStart() {
    run(async () => setSetup(await setupMfa()));
  }

  function handleEnable(e) {
    e.preventDefault();
    run(async () => {
      setUser(await enableMfa(code));
      setSetup(null);
    });
  }

  function handleDisable(e) {
    e.preventDefault();
    run(async () => setUser(await disableMfa(code)));
  }

  return (
    <div className="sheet">
      <section className={`panel ${styles.wrap}`}>
        <h2>Contul meu</h2>
        <p className={styles.note}>
          {user.nume}, {user.email}
        </p>
        <h3 className={styles.subtitle}>Verificare în doi pași</h3>
        <p data-testid="mfa-status">
          {user.mfa
            ? "Activă. La autentificare scrii parola și codul din aplicația de pe telefon."
            : "Inactivă. Dacă o activezi, la autentificare vei scrie și un cod din Google Authenticator sau Microsoft Authenticator."}
        </p>
        {!user.mfa && !setup && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
            disabled={sending}
            data-testid="mfa-setup"
          >
            Activează
          </button>
        )}
        {!user.mfa && setup && (
          <form className={styles.form} onSubmit={handleEnable} noValidate>
            <p>Scanează codul QR cu aplicația de autentificare, apoi scrie codul pe care îl arată.</p>
            <img
              className={styles.qr}
              src={setup.qr}
              width="220"
              height="220"
              alt="Cod QR pentru aplicația de autentificare"
            />
            <p className={styles.secret}>
              Nu poți scana? Scrie cheia în aplicație: <code data-testid="mfa-secret">{setup.secret}</code>
            </p>
            <CodeField value={code} onChange={setCode} />
            <button
              className={`btn btn-primary ${styles.submit}`}
              disabled={sending}
              data-testid="mfa-enable"
            >
              Confirmă codul
            </button>
          </form>
        )}
        {user.mfa && (
          <form className={styles.form} onSubmit={handleDisable} noValidate>
            <CodeField value={code} onChange={setCode} />
            <button className="btn btn-secondary" disabled={sending} data-testid="mfa-disable">
              Dezactivează
            </button>
          </form>
        )}
        {error && (
          <p className="error" role="alert" data-testid="mfa-error">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
