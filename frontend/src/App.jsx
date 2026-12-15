import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MovementForm from './components/MovementForm.jsx';
import MovementList from './components/MovementList.jsx';
import AccountForm from './components/AccountForm.jsx';
import AccountList from './components/AccountList.jsx';

function SectionPlaceholder({ title, description, icon }) {
  return (
    <section className="flex flex-col gap-xl">
      <div className="flex flex-col gap-xs">
        <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
        <p className="font-body text-body-md text-on-surface-variant">{description}</p>
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-2xl flex flex-col items-center text-center gap-md">
        <span
          className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="material-symbols-outlined text-headline-md">{icon}</span>
        </span>
        <p className="font-body text-title-md text-on-surface">
          Sección en construcción
        </p>
      </div>
    </section>
  );
}

function SuccessBadge({ message }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-sm px-lg py-sm rounded-full bg-primary-soft text-on-primary-soft border border-primary/20 font-body text-label-md"
    >
      <span
        className="material-symbols-outlined text-title-md"
        style={{ fontVariationSettings: "'FILL' 1" }}
        aria-hidden="true"
      >
        check_circle
      </span>
      <span>{message}</span>
    </div>
  );
}

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editingMovement, setEditingMovement] = useState(null);
  const [accountRefreshTrigger, setAccountRefreshTrigger] = useState(0);
  const [editingAccount, setEditingAccount] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Oculta automáticamente el badge de éxito a los 3 segundos
  useEffect(() => {
    if (!successMessage) return undefined;

    const timer = setTimeout(() => {
      setSuccessMessage('');
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  const handleMovementSaved = (action) => {
    setEditingMovement(null);
    setRefreshTrigger((prev) => prev + 1);
    setSuccessMessage(
      action === 'update'
        ? 'Movimiento actualizado con éxito'
        : 'Movimiento registrado con éxito'
    );
  };

  const handleEditMovement = (movement) => {
    setEditingMovement(movement);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMovementDeleted = (deletedId) => {
    if (editingMovement?.id === deletedId) {
      setEditingMovement(null);
    }
    setRefreshTrigger((prev) => prev + 1);
    setSuccessMessage('Movimiento eliminado con éxito');
  };

  const handleAccountSaved = (action) => {
    setEditingAccount(null);
    setAccountRefreshTrigger((prev) => prev + 1);
    setSuccessMessage(
      action === 'update'
        ? 'Cuenta actualizada con éxito'
        : 'Cuenta registrada con éxito'
    );
  };

  const handleEditAccount = (account) => {
    setEditingAccount(account);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAccountDeleted = (deletedId) => {
    if (editingAccount?.id === deletedId) {
      setEditingAccount(null);
    }
    setAccountRefreshTrigger((prev) => prev + 1);
    setSuccessMessage('Cuenta eliminada con éxito');
  };

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/movimientos" replace />} />
        <Route
          path="/movimientos"
          element={
            <>
              <div className="flex flex-wrap items-start justify-between gap-md">
                <div className="flex flex-col gap-xs">
                  <h1 className="font-headline text-headline-lg text-on-surface">
                    Movimientos
                  </h1>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Consultá y registrá tus ingresos y gastos.
                  </p>
                </div>

                <SuccessBadge message={successMessage} />
              </div>

              <MovementForm
                editingMovement={editingMovement}
                onCreated={handleMovementSaved}
                onCancelEdit={() => setEditingMovement(null)}
              />
              <MovementList
                refreshTrigger={refreshTrigger}
                onEdit={handleEditMovement}
                onDeleted={handleMovementDeleted}
              />
            </>
          }
        />
        <Route
          path="/cuentas"
          element={
            <>
              <div className="flex flex-wrap items-start justify-between gap-md">
                <div className="flex flex-col gap-xs">
                  <h1 className="font-headline text-headline-lg text-on-surface">
                    Cuentas y medios de pago
                  </h1>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Consultá dónde está guardado tu dinero hoy entre efectivo, bancos y billeteras.
                  </p>
                </div>

                <SuccessBadge message={successMessage} />
              </div>

              <AccountForm
                editingAccount={editingAccount}
                onCreated={handleAccountSaved}
                onCancelEdit={() => setEditingAccount(null)}
              />
              <AccountList
                refreshTrigger={accountRefreshTrigger}
                onEdit={handleEditAccount}
                onDeleted={handleAccountDeleted}
              />
            </>
          }
        />
        <Route
          path="/obligaciones"
          element={
            <SectionPlaceholder
              title="Obligaciones"
              description="Cuentas por pagar que reservan parte de tu dinero disponible."
              icon="event_note"
            />
          }
        />
        <Route path="*" element={<Navigate to="/movimientos" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
