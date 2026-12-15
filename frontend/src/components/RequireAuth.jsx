import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Protege las rutas privadas redirigiendo a /login si no hay sesión activa. */
function RequireAuth() {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface font-body flex items-center justify-center p-lg">
        <div
          role="status"
          aria-live="polite"
          className="bg-surface-container-lowest border border-outline-variant rounded-lg px-xl py-lg flex items-center gap-sm"
        >
          <span
            className="material-symbols-outlined text-title-lg text-on-surface-variant"
            aria-hidden="true"
          >
            hourglass_empty
          </span>
          <span className="font-body text-body-md text-on-surface-variant">
            Verificando sesión…
          </span>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export default RequireAuth;
