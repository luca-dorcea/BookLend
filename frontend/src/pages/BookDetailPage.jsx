import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteBook, fetchBook, fetchCategories, fetchReaders, updateBook } from "../api.js";
import { useAuth } from "../auth/useAuth.js";
import { CONDITION_LABELS } from "../constants.js";
import BookForm from "../components/BookForm.jsx";
import Spine from "../components/Spine.jsx";
import Stamp from "../components/Stamp.jsx";
import styles from "./BookDetailPage.module.css";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user.rol === "admin";
  const [book, setBook] = useState(null);
  const [categories, setCategories] = useState([]);
  const [readers, setReaders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [bookData, categoryData, readerData] = await Promise.all([
          fetchBook(id),
          fetchCategories(),
          isAdmin ? fetchReaders() : null,
        ]);
        if (!ignore) {
          setBook(bookData);
          setCategories(categoryData);
          setReaders(readerData);
          setError(null);
        }
      } catch (err) {
        if (!ignore) {
          setBook(null);
          setError(err.message);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [id, isAdmin]);

  async function handleSave(changes) {
    const updated = await updateBook(book.id, changes);
    setBook(updated);
    setError(null);
    setEditing(false);
  }

  async function handleDelete() {
    try {
      await deleteBook(book.id);
      navigate("/", { state: { deleted: book } });
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="sheet">
        <p className="info" data-testid="loading">
          Se încarcă cartea…
        </p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="sheet">
        <section className="panel">
          <p className="error" data-testid="error">
            Cartea nu a putut fi încărcată: {error}.
          </p>
          <Link to="/" className={styles.back}>
            Înapoi la bibliotecă
          </Link>
        </section>
      </div>
    );
  }

  const facts = [
    { label: "Autor", value: book.author },
    { label: "Categorie", value: book.category_name ?? "Fără categorie" },
    { label: "Tip", value: book.type },
    { label: "Gen", value: book.genre },
    { label: "Apărută în", value: book.year },
    { label: "Pagini", value: book.pages },
    { label: "Editura", value: book.publisher },
    { label: "Stare", value: CONDITION_LABELS[book.condition] },
    { label: "Adăugată la", value: new Date(book.created_at).toLocaleString("ro-RO") },
  ].filter((fact) => fact.value);

  return (
    <div className="sheet">
      <section className={`panel ${styles.detail}`} data-testid="detail">
        <Link to="/" className={styles.back}>
          Înapoi la bibliotecă
        </Link>
        <div className={styles.layout}>
          <div className={styles.cover}>
            <Spine book={book} showTitle className={styles.spine} />
          </div>
          {editing ? (
            <div className={styles.edit}>
              <h2>Editează cartea</h2>
              <BookForm
                categories={categories}
                readers={readers}
                initial={book}
                onSubmit={handleSave}
                submitLabel="Salvează"
                resetAfterSave={false}
                showStatus
              />
              <button
                type="button"
                className={`btn btn-secondary ${styles.cancel}`}
                onClick={() => setEditing(false)}
              >
                Renunță
              </button>
            </div>
          ) : (
            <div>
              <h2 className={styles.title} data-testid="detail-title">
                {book.title}
              </h2>
              {book.author && <p className={styles.author}>{book.author}</p>}
              <div className={styles.status}>
                {book.returned ? (
                  <p className={styles.home}>Pe raft</p>
                ) : (
                  <Stamp borrower={book.borrower} tilt={-3} />
                )}
              </div>
              {book.summary && <p className={styles.summary}>{book.summary}</p>}
              <dl className={styles.fields}>
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              {error && (
                <p className="error" data-testid="error">
                  Nu am putut șterge cartea: {error}.
                </p>
              )}
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setEditing(true)}
                  data-testid="detail-edit"
                >
                  Editează
                </button>
                <button
                  type="button"
                  className="btn btn-quiet-danger"
                  onClick={handleDelete}
                  aria-label={`Șterge ${book.title}`}
                  data-testid="detail-delete"
                >
                  Șterge
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
