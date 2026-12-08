import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.js";
import BookList from "../components/BookList.jsx";
import LentList from "../components/LentList.jsx";
import Shelf from "../components/Shelf.jsx";
import { counterText } from "../counter.js";
import { SAMPLE_BOOKS } from "../sampleBooks.js";
import library from "./LibraryPage.module.css";
import styles from "./PreviewPage.module.css";

export default function PreviewPage() {
  const { user } = useAuth();

  if (user) return <Navigate to="/" replace />;

  const lentBooks = SAMPLE_BOOKS.filter((b) => !b.returned);

  return (
    <div data-testid="preview">
      <div className={library.top}>
        <Shelf books={SAMPLE_BOOKS} />
        <div className={library.label}>
          <p>Ține evidența cărților împrumutate prietenilor și familiei.</p>
          <p className={library.count}>{counterText(SAMPLE_BOOKS)}</p>
        </div>
      </div>
      <div className={`sheet ${library.grid}`}>
        <div className={styles.notice}>
          <p>
            Ești vizitator și vezi o bibliotecă de exemplu, pe care nu o poți modifica. Cu un cont
            ai biblioteca ta: adaugi cărți, le împrumuți și le editezi.
          </p>
          <Link to="/register" className="btn btn-primary">
            Creează cont
          </Link>
          <Link to="/login" className="btn btn-secondary">
            Intră în cont
          </Link>
        </div>
        <aside className={library.sidebar}>
          <section className="panel">
            <h2>Cărți împrumutate</h2>
            <LentList books={lentBooks} readOnly />
          </section>
        </aside>
        <section className="panel">
          <h2>Biblioteca de exemplu</h2>
          <BookList books={SAMPLE_BOOKS} readOnly />
        </section>
      </div>
    </div>
  );
}
