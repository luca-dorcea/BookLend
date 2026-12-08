import { useState } from "react";
import { CONDITIONS, TYPES } from "../constants.js";
import styles from "./BookForm.module.css";

const MAX_TITLE = 100;
const MAX_AUTHOR = 60;
const MAX_BORROWER = 50;

const EMPTY = {
  title: "",
  author: "",
  type: "Roman",
  condition: "good",
  category_id: null,
  borrower: "",
  reader_id: null,
  returned: true,
};

export default function BookForm({
  categories = [],
  readers = null,
  initial = EMPTY,
  onSubmit,
  submitLabel = "Adaugă cartea",
  resetAfterSave = true,
  showStatus = false,
}) {
  const [title, setTitle] = useState(initial.title);
  const [author, setAuthor] = useState(initial.author ?? "");
  const [type, setType] = useState(initial.type ?? EMPTY.type);
  const [condition, setCondition] = useState(initial.condition);
  const [categoryId, setCategoryId] = useState(initial.category_id);
  const [borrower, setBorrower] = useState(initial.borrower ?? "");
  const [readerId, setReaderId] = useState(initial.reader_id);
  const [returned, setReturned] = useState(initial.returned);
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState("");
  const [sending, setSending] = useState(false);

  function validate() {
    const t = title.trim();
    if (t === "") return ["title", "Titlul nu poate fi gol."];
    if (t.length > MAX_TITLE) return ["title", `Titlul poate avea cel mult ${MAX_TITLE} de caractere.`];
    if (author.trim().length > MAX_AUTHOR) {
      return ["author", `Numele autorului poate avea cel mult ${MAX_AUTHOR} de caractere.`];
    }
    if (!readers && borrower.trim().length > MAX_BORROWER) {
      return ["borrower", `Numele cititorului poate avea cel mult ${MAX_BORROWER} de caractere.`];
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setErrorField(problem[0]);
      setError(problem[1]);
      return;
    }
    setError("");
    setErrorField("");
    setSending(true);
    try {
      const reader = readers ? { reader_id: readerId } : { borrower: borrower.trim() };
      const staysHome = readers ? readerId === null : borrower.trim() === "";
      await onSubmit({
        title: title.trim(),
        author: author.trim(),
        type,
        condition,
        category_id: categoryId,
        ...reader,
        returned: showStatus ? returned : staysHome,
      });
      if (resetAfterSave) {
        setTitle(EMPTY.title);
        setAuthor(EMPTY.author);
        setType(EMPTY.type);
        setCondition(EMPTY.condition);
        setCategoryId(EMPTY.category_id);
        setBorrower(EMPTY.borrower);
        setReaderId(EMPTY.reader_id);
      }
    } catch (err) {
      setError(`Nu am putut salva cartea: ${err.message}.`);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Titlul cărții
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Baltagul"
          maxLength={MAX_TITLE}
          autoComplete="off"
          aria-invalid={errorField === "title"}
          data-testid="form-title"
        />
      </label>
      <label>
        Autor
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Ex: Mihail Sadoveanu (opțional)"
          maxLength={MAX_AUTHOR}
          autoComplete="off"
          aria-invalid={errorField === "author"}
          data-testid="form-author"
        />
      </label>
      <label>
        Categorie
        <select
          value={categoryId ?? ""}
          onChange={(e) => setCategoryId(e.target.value === "" ? null : Number(e.target.value))}
          data-testid="form-category_id"
        >
          <option value="">Fără categorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>
      <div className={styles.row}>
        <label>
          Tip
          <select value={type} onChange={(e) => setType(e.target.value)} data-testid="form-type">
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Starea cărții
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            data-testid="form-condition"
          >
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Cititor
        {readers ? (
          <select
            value={readerId ?? ""}
            onChange={(e) => setReaderId(e.target.value === "" ? null : Number(e.target.value))}
            data-testid="form-reader"
          >
            <option value="">Niciun cititor</option>
            {readers.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nume}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={borrower}
            onChange={(e) => setBorrower(e.target.value)}
            placeholder="Ex: Radu (opțional)"
            maxLength={MAX_BORROWER}
            autoComplete="off"
            aria-invalid={errorField === "borrower"}
            aria-describedby={showStatus ? undefined : "borrower-hint"}
            data-testid="form-borrower"
          />
        )}
        {!showStatus && !readers && (
          <span id="borrower-hint" className={styles.hint}>
            Lasă gol dacă rămâne pe raft.
          </span>
        )}
      </label>
      {showStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={returned}
            onChange={(e) => setReturned(e.target.checked)}
            data-testid="form-returned"
          />
          Pe raft
        </label>
      )}
      {error && (
        <p className="error" data-testid="form-error">
          {error}
        </p>
      )}
      <button
        type="submit"
        className={`btn btn-primary ${styles.submit}`}
        disabled={sending}
        data-testid="form-submit"
      >
        {sending ? "Se salvează…" : submitLabel}
      </button>
    </form>
  );
}
