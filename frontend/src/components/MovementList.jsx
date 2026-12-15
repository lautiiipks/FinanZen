import { useEffect, useState } from 'react';
import { getAll, remove } from '../services/movements.service.js';
import { getAll as getAllAccounts } from '../services/accounts.service.js';
import {
  ACCOUNTS,
  CATEGORIES,
  formatAmount,
  formatDisplayDate
} from '../constants/catalogs.js';

const TYPE_FILTERS = [
  { value: 'todos', label: 'Todos' },
  { value: 'ingreso', label: 'Ingresos' },
  { value: 'gasto', label: 'Gastos' }
];

const getCategoryName = (categoriaId) => {
  const category = CATEGORIES.find((c) => c.id === categoriaId);
  return category ? category.nombre : 'Sin categoría';
};

const getPaymentMethodLabel = (cuentaId, accounts) => {
  const account = accounts.find((a) => a.id === cuentaId);
  if (!account) return 'Cuenta no disponible';
  const typeLabel = account.tipo === 'efectivo' ? 'Efectivo' : 'Transferencia';
  return `${typeLabel} (${account.nombre})`;
};

/** Ordena movimientos del más reciente al más antiguo por fecha y created_at. */
const sortMovementsNewestFirst = (list) =>
  [...list].sort((a, b) => {
    const dateCompare = String(b.fecha || '').localeCompare(String(a.fecha || ''));
    if (dateCompare !== 0) return dateCompare;
    return String(b.created_at || '').localeCompare(String(a.created_at || ''));
  });

/** Lista los movimientos financieros, filtra por tipo y maneja estados loading, error y empty. */
function MovementList({ refreshTrigger, onEdit, onDeleted }) {
  const [movements, setMovements] = useState([]);
  const [accounts, setAccounts] = useState(ACCOUNTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [retryTrigger, setRetryTrigger] = useState(0);
  const [filterTipo, setFilterTipo] = useState('todos');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadMovements = async () => {
      setLoading(true);
      setError('');
      setActionError('');
      setConfirmDeleteId(null);

      try {
        const [movementsData, accountsData] = await Promise.all([
          getAll(),
          getAllAccounts().catch(() => null)
        ]);

        if (!cancelled) {
          setMovements(Array.isArray(movementsData) ? movementsData : []);
          if (Array.isArray(accountsData) && accountsData.length > 0) {
            setAccounts(accountsData);
          }
        }
      } catch {
        if (!cancelled) {
          setError('No se pudieron cargar los movimientos. Intentá de nuevo.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadMovements();

    return () => {
      cancelled = true;
    };
  }, [refreshTrigger, retryTrigger]);

  /** Vuelve a disparar la carga de movimientos tras un error. */
  const handleRetry = () => {
    setRetryTrigger((prev) => prev + 1);
  };

  /** Cambia la pestaña de filtro y limpia cualquier confirmación pendiente. */
  const handleFilterChange = (nextTipo) => {
    setFilterTipo(nextTipo);
    setConfirmDeleteId(null);
  };

  /** Confirma y ejecuta la eliminación de un movimiento mediante remove(id). */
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
          'No se pudo eliminar el movimiento.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredMovements = sortMovementsNewestFirst(
    filterTipo === 'todos'
      ? movements
      : movements.filter((mov) => mov.tipo === filterTipo)
  );

  return (
    <section aria-label="Listado de movimientos" className="flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <h2 className="font-headline text-headline-md text-on-surface">
          Movimientos financieros
        </h2>
        {!loading && !error && (
          <span className="font-body text-label-md text-on-surface-variant">
            Mostrando {filteredMovements.length}{' '}
            {filteredMovements.length === 1 ? 'movimiento' : 'movimientos'}
          </span>
        )}
      </div>

      {/* Pestañas de filtro por tipo */}
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md flex flex-wrap items-center gap-sm"
        role="group"
        aria-label="Filtrar por tipo"
      >
        {TYPE_FILTERS.map((tab) => {
          const isActive = filterTipo === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleFilterChange(tab.value)}
              className={`min-h-10 px-lg py-sm rounded-full font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer ${
                isActive
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Estado 1: Loading */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="bg-surface-container-low border border-outline-variant rounded-lg p-xl flex items-center justify-center gap-sm"
        >
          <span
            className="material-symbols-outlined text-title-lg text-on-surface-variant"
            aria-hidden="true"
          >
            hourglass_empty
          </span>
          <p className="font-body text-body-md text-on-surface-variant">
            Cargando movimientos…
          </p>
        </div>
      )}

      {/* Estado 2: Error al cargar */}
      {!loading && error && (
        <div
          role="alert"
          className="bg-error-container border border-error/20 rounded-lg p-lg flex flex-wrap items-center justify-between gap-md text-on-error-container"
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

      {/* Error de acción (eliminar) sin ocultar la lista */}
      {!loading && !error && actionError && (
        <div
          role="alert"
          className="bg-error-container border border-error/20 rounded-lg p-md text-on-error-container font-body text-body-md"
        >
          {actionError}
        </div>
      )}

      {/* Estado 3: Empty */}
      {!loading && !error && filteredMovements.length === 0 && (
        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-2xl flex flex-col items-center text-center gap-md">
          <span
            className="w-12 h-12 rounded-full bg-surface-container-lowest text-on-surface-variant border border-outline-variant flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="material-symbols-outlined text-headline-md">
              receipt_long
            </span>
          </span>
          <p className="font-body text-title-md text-on-surface">
            {movements.length === 0
              ? 'No hay movimientos cargados. Registrá el primero.'
              : 'No hay movimientos para el filtro seleccionado.'}
          </p>
          {movements.length > 0 && filterTipo !== 'todos' && (
            <button
              type="button"
              onClick={() => handleFilterChange('todos')}
              className="inline-flex items-center justify-center min-h-10 px-lg py-sm rounded-md bg-primary-soft text-on-primary-soft hover:bg-primary hover:text-on-primary font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer"
            >
              Ver todos
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredMovements.length > 0 && (
        <ul className="flex flex-col gap-sm">
          {filteredMovements.map((mov) => {
            const isIncome = mov.tipo === 'ingreso';
            const isConfirming = confirmDeleteId === mov.id;
            const isDeleting = deletingId === mov.id;
            const categoryName = getCategoryName(mov.categoria_id);

            return (
              <li
                key={mov.id}
                className="bg-surface-container-lowest border border-outline-variant rounded-lg px-lg py-md flex flex-col sm:flex-row sm:items-center justify-between gap-md"
              >
                <div className="flex items-center gap-md min-w-0">
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isIncome
                        ? 'bg-primary-soft text-on-primary-soft'
                        : 'bg-error-container text-on-error-container'
                    }`}
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-title-lg">
                      {isIncome ? 'arrow_upward' : 'arrow_downward'}
                    </span>
                  </span>

                  <div className="flex flex-col gap-xs min-w-0">
                    <span className="font-body text-title-md text-on-surface truncate">
                      {mov.descripcion || categoryName}
                    </span>
                    <span className="font-body text-body-md text-on-surface-variant break-words">
                      {isIncome ? 'Ingreso' : 'Gasto'} · {categoryName} ·{' '}
                      {getPaymentMethodLabel(mov.cuenta_id, accounts)} ·{' '}
                      {formatDisplayDate(mov.fecha)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-md shrink-0">
                  <span
                    className={`font-headline text-title-md tabular-nums ${
                      isIncome ? 'text-primary' : 'text-error'
                    }`}
                  >
                    {isIncome ? '+' : '-'}$ {formatAmount(mov.monto)}
                  </span>

                  <div className="flex items-center gap-xs">
                    {!isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            if (onEdit) onEdit(mov);
                          }}
                          className="inline-flex items-center gap-xs min-h-9 px-md py-xs rounded-md bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            edit
                          </span>
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(mov.id)}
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
                          onClick={() => handleConfirmDelete(mov.id)}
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
      )}
    </section>
  );
}

export default MovementList;
