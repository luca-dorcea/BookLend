import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth.js";

export default function ProtectedRoute() {
  const { user, checking, sessionError } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="sheet">
        <p className="info">Se verifică sesiunea…</p>
      </div>
    );
  }

  if (!user && sessionError) {
    return (
      <div className="sheet">
        <p className="error" data-testid="error">
          Nu am putut verifica sesiunea: {sessionError}. Verifică dacă rulează serverul (
          <code>npm run dev</code> în <code>backend</code>), apoi reîncarcă pagina.
        </p>
        <p>
          Fără server poți <Link to="/vizitator">vedea site-ul ca vizitator</Link>.
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
