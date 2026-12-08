import styles from "./CodeField.module.css";

export default function CodeField({ value, onChange, autoFocus }) {
  return (
    <label>
      Cod de 6 cifre
      <input
        type="text"
        className={styles.code}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="numeric"
        maxLength={7}
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        data-testid="mfa-code"
      />
    </label>
  );
}
