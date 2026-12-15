import { useEffect, useState } from 'react';
import { getAll, remove } from '../services/accounts.service.js';

const formatCurrency = (amount) =>
  `$ ${Number(amount || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

/** Lista las cuentas agrupadas según cuentas.html con acciones de editar, eliminar y estados loading/error/empty. */
function AccountList({ refreshTrigger, onEdit, onDeleted }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [retryTrigger, setRetryTrigger] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadAccounts = async () => {
      setLoading(true);
      setError('');
      setActionError('');

      try {
        const data = await getAll();
        if (!cancelled) {
          setAccounts(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          setError('No se pudieron cargar las cuentas. Intentá de nuevo.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadAccounts();

    return () => {
      cancelled = true;
    };
  }, [refreshTrigger, retryTrigger]);

  const handleRetry = () => {
    setRetryTrigger((prev) => prev + 1);
  };

  /** Confirma y ejecuta la eliminación de una cuenta mediante remove(id). */
  const handleConfirmDelete = async (id) => {
    setActionError('');
    setDeletingId(id);

    try {
      await remove(id);
      setConfirmDeleteId(null);
      if (onDeleted) onDeleted(id);
    } catch (err) {
      setConfirmDeleteId(null);
      setActionError(
        err.response?.data?.data?.message ||
          err.response?.data?.message ||
          'No se pudo eliminar la cuenta.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const cashAccounts = accounts.filter((acc) => acc.tipo === 'efectivo');
  const bankAccounts = accounts.filter((acc) => acc.tipo === 'transferencia');

  const totalCash = cashAccounts.reduce((sum, acc) => sum + Number(acc.saldo || 0), 0);
  const totalBank = bankAccounts.reduce((sum, acc) => sum + Number(acc.saldo || 0), 0);
  const totalBalance = totalCash + totalBank;

  const renderAccountSection = (title, items, isCash) => {
    if (items.length === 0) return null;

    return (
      <section className="flex flex-col gap-md">
        <h2 className="font-headline text-title-lg text-on-surface">{title}</h2>
        <ul className="bg-surface-container-lowest border border-outline-variant rounded-xl divide-y divide-outline-variant">
          {items.map((acc) => {
            const isConfirming = confirmDeleteId === acc.id;
            const isDeleting = deletingId === acc.id;

            return (
              <li
                key={acc.id}
                className="px-lg py-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md"
              >
                <div className="flex items-center gap-md min-w-0">
                  <span
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                      isCash
                        ? 'bg-primary-soft text-on-primary-soft'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-title-lg">
                      {isCash ? 'payments' : 'account_balance'}
                    </span>
                  </span>

                  <div className="flex flex-col gap-xs min-w-0">
                    <div className="flex flex-wrap items-center gap-sm">
                      <span className="font-body text-title-md text-on-surface truncate">
                        {acc.nombre}
                      </span>
                      <span
                        className={`inline-flex items-center px-sm py-xs rounded-full font-body text-label-sm ${
                          acc.activa
                            ? 'bg-primary-soft text-on-primary-soft'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {acc.activa ? 'Activa' : 'Inactiva'}
                      </span>
                    </div>
                    <span className="font-body text-body-md text-on-surface-variant">
                      {acc.tipo === 'efectivo' ? 'Efectivo' : 'Transferencia'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-md shrink-0">
                  <span className="font-headline text-title-lg text-on-surface tabular-nums">
                    {formatCurrency(acc.saldo)}
                  </span>

                  <div className="flex items-center gap-xs">
                    {!isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit && onEdit(acc)}
                          className="inline-flex items-center gap-xs min-h-9 px-md py-xs rounded-md bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            edit
                          </span>
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(acc.id)}
                          className="inline-flex items-center gap-xs min-h-9 px-md py-xs rounded-md bg-error-container/60 text-on-error-container hover:bg-error-container font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                          <span>Eliminar</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleConfirmDelete(acc.id)}
                          className="inline-flex items-center gap-xs min-h-9 px-md py-xs rounded-md bg-error text-on-error hover:opacity-90 disabled:opacity-60 font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer"
                        >
                          <span>{isDeleting ? 'Eliminando...' : 'Confirmar'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex items-center gap-xs min-h-9 px-md py-xs rounded-md bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer"
                        >
                          <span>Cancelar</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-xl">
      {/* Estado 1: Loading */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="bg-surface-container-low border border-outline-variant rounded-xl p-xl flex items-center justify-center gap-sm"
        >
          <span
            className="material-symbols-outlined text-title-lg text-on-surface-variant"
            aria-hidden="true"
          >
            hourglass_empty
          </span>
          <p className="font-body text-body-md text-on-surface-variant">
            Cargando cuentas…
          </p>
        </div>
      )}

      {/* Estado 2: Error al cargar */}
      {!loading && error && (
        <div
          role="alert"
          className="bg-error-container border border-error/20 rounded-xl p-lg flex flex-wrap items-center justify-between gap-md text-on-error-container"
        >
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              error
            </span>
            <p className="font-body text-body-md">{error}</p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center gap-xs min-h-10 px-lg py-sm rounded-md bg-error text-on-error hover:opacity-90 font-body text-label-md transition-opacity duration-[120ms] ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              refresh
            </span>
            <span>Reintentar</span>
          </button>
        </div>
      )}

      {/* Error de acción (eliminar) sin ocultar las cuentas */}
      {!loading && !error && actionError && (
        <div
          role="alert"
          className="bg-error-container border border-error/20 rounded-xl p-md text-on-error-container font-body text-body-md"
        >
          {actionError}
        </div>
      )}

      {/* Estado 3: Empty */}
      {!loading && !error && accounts.length === 0 && (
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-2xl flex flex-col items-center text-center gap-md">
          <span
            className="w-12 h-12 rounded-full bg-surface-container-lowest text-on-surface-variant border border-outline-variant flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="material-symbols-outlined text-headline-md">
              account_balance
            </span>
          </span>
          <p className="font-body text-title-md text-on-surface">
            No hay cuentas cargadas. Registrá la primera.
          </p>
        </div>
      )}

      {!loading && !error && accounts.length > 0 && (
        <>
          {/* Consolidated Total Hero */}
          <section
            aria-label="Saldo total consolidado"
            className="bg-surface-container-lowest border border-outline-variant rounded-xl p-xl flex flex-col gap-lg"
          >
            <div className="flex flex-col gap-xs">
              <span className="font-body text-label-lg text-on-surface-variant">
                Saldo total consolidado
              </span>
              <p
                className={`font-headline text-display-lg-mobile md:text-display-lg tabular-nums ${
                  totalBalance >= 0 ? 'text-primary' : 'text-error'
                }`}
              >
                {formatCurrency(totalBalance)}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Calculado a partir de los ingresos y gastos registrados por cuenta.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-sm border-t border-outline-variant">
              <div className="bg-surface-container-low rounded-lg p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-sm">
                  <span
                    className="w-9 h-9 rounded-full bg-surface-container-lowest text-secondary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-title-md">
                      payments
                    </span>
                  </span>
                  <span className="font-body text-label-lg text-on-surface">
                    Total efectivo
                  </span>
                </div>
                <span className="font-headline text-title-lg text-on-surface tabular-nums">
                  {formatCurrency(totalCash)}
                </span>
              </div>

              <div className="bg-surface-container-low rounded-lg p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-sm">
                  <span
                    className="w-9 h-9 rounded-full bg-surface-container-lowest text-secondary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-title-md">
                      account_balance
                    </span>
                  </span>
                  <span className="font-body text-label-lg text-on-surface">
                    Bancos y billeteras
                  </span>
                </div>
                <span className="font-headline text-title-lg text-on-surface tabular-nums">
                  {formatCurrency(totalBank)}
                </span>
              </div>
            </div>
          </section>

          {renderAccountSection('Efectivo', cashAccounts, true)}
          {renderAccountSection(
            'Cuentas bancarias y billeteras virtuales',
            bankAccounts,
            false
          )}
        </>
      )}
    </div>
  );
}

export default AccountList;
