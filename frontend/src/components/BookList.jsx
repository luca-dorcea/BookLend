import BookCard from "./BookCard.jsx";
import styles from "./BookList.module.css";

export default function BookList({ books, emptyText, justLentId, readOnly, onLend, onToggle, onDelete }) {
  if (books.length === 0) {
    return (
      <p className="empty" data-testid={readOnly ? "library-empty" : "empty"}>
        {emptyText}
      </p>
    );
  }

  return (
    <ul className={styles.list}>
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          isNew={book.id === justLentId}
          readOnly={readOnly || book.received}
          onLend={onLend}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
