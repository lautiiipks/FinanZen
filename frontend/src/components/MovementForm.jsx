import { useEffect, useState } from 'react';
import { create, update } from '../services/movements.service.js';
import { getAll as getAllAccounts } from '../services/accounts.service.js';
import {
  ACCOUNTS,
  CATEGORIES,
  MOVEMENT_TYPES,
  SEED_USER_ID,
  getTodayIsoDate
} from '../constants/catalogs.js';

const getDefaultCategoryForType = (tipo) =>
  CATEGORIES.find((cat) => cat.tipo === tipo)?.id || '';

/** Formulario para registrar o editar ingresos y gastos según el modelo de datos. */
function MovementForm({ editingMovement, onCreated, onCancelEdit }) {
  const [accounts, setAccounts] = useState(ACCOUNTS);
  const [tipo, setTipo] = useState('gasto');
  const [categoriaId, setCategoriaId] = useState(() =>
    getDefaultCategoryForType('gasto')
  );
  const [cuentaId, setCuentaId] = useState(ACCOUNTS[0]?.id || '');
  const [monto, setMonto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fecha, setFecha] = useState(getTodayIsoDate);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(editingMovement);
  const availableCategories = CATEGORIES.filter((cat) => cat.tipo === tipo);
  const selectableAccounts = accounts.filter(
    (acc) => acc.activa !== false || acc.id === editingMovement?.cuenta_id
  );

  // Carga las cuentas reales desde /api/accounts para mantener sincronizado el selector
  useEffect(() => {
    let cancelled = false;

    const loadAccounts = async () => {
      try {
        const data = await getAllAccounts();
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setAccounts(data);
          if (!editingMovement) {
            const firstActive = data.find((acc) => acc.activa !== false) || data[0];
            setCuentaId((prev) =>
              data.some((acc) => acc.id === prev && acc.activa !== false)
                ? prev
                : firstActive?.id || ''
            );
          }
        }
      } catch {
        // Conserva el catálogo fallback si falla la carga inicial de cuentas
      }
    };

    loadAccounts();

    return () => {
      cancelled = true;
    };
  }, []);

  /** Restaura el formulario a los valores iniciales de alta. */
  const resetForm = (accountsSource = accounts) => {
    const firstActive = accountsSource.find((acc) => acc.activa !== false) || accountsSource[0];
    setTipo('gasto');
    setCategoriaId(getDefaultCategoryForType('gasto'));
    setCuentaId(firstActive?.id || '');
    setMonto('');
    setDescripcion('');
    setFecha(getTodayIsoDate());
    setError('');
  };

  // Carga los datos en el formulario cuando se selecciona un movimiento para editar
  useEffect(() => {
    if (editingMovement) {
      setTipo(editingMovement.tipo || 'gasto');
      setCategoriaId(
        editingMovement.categoria_id ||
          getDefaultCategoryForType(editingMovement.tipo || 'gasto')
      );
      setCuentaId(editingMovement.cuenta_id || accounts[0]?.id || '');
      setMonto(
        editingMovement.monto !== undefined && editingMovement.monto !== null
          ? String(editingMovement.monto)
          : ''
      );
      setDescripcion(editingMovement.descripcion ?? '');
      setFecha(String(editingMovement.fecha || getTodayIsoDate()).slice(0, 10));
      setError('');
    } else {
      resetForm(accounts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingMovement]);

  /** Cambia el tipo de movimiento y selecciona la primera categoría compatible. */
  const handleTipoChange = (nextTipo) => {
    setTipo(nextTipo);
    setCategoriaId(getDefaultCategoryForType(nextTipo));
  };

  /** Crea o actualiza el movimiento según editingMovement y notifica al padre. */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const parsedAmount = Number(Number(monto).toFixed(2));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('El monto debe ser un número mayor a 0.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        cuenta_id: cuentaId,
        categoria_id: categoriaId,
        tipo,
        monto: parsedAmount,
        descripcion: descripcion.trim() || null,
        fecha
      };

      if (isEditing) {
        await update(editingMovement.id, payload);
        resetForm();
        if (onCreated) onCreated('update');
      } else {
        await create({
          usuario_id: SEED_USER_ID,
          ...payload
        });
        resetForm();
        if (onCreated) onCreated('create');
      }
    } catch (err) {
      setError(
        err.response?.data?.data?.message ||
          err.response?.data?.message ||
          (isEditing
            ? 'No se pudo actualizar el movimiento'
            : 'No se pudo registrar el movimiento')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg md:p-xl flex flex-col gap-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <h2 className="font-headline text-headline-md text-on-surface">
            {isEditing ? 'Editar movimiento' : 'Registrar movimiento'}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {isEditing
              ? 'Modificá los datos del movimiento seleccionado y guardá los cambios.'
              : 'Registrá un ingreso o gasto con su categoría y medio de pago.'}
          </p>
        </div>

        {isEditing && (
          <span className="inline-flex items-center px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-body text-label-sm">
            Modo edición
          </span>
        )}
      </div>

      <fieldset disabled={submitting} className="grid grid-cols-1 md:grid-cols-2 gap-md border-0 p-0 m-0">
        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Tipo
          </span>
          <select
            value={tipo}
            onChange={(e) => handleTipoChange(e.target.value)}
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            required
          >
            {MOVEMENT_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Categoría
          </span>
          <select
            value={categoriaId}
            onChange={(e) => setCategoriaId(e.target.value)}
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            required
          >
            {availableCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Medio de pago
          </span>
          <select
            value={cuentaId}
            onChange={(e) => setCuentaId(e.target.value)}
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            required
          >
            {selectableAccounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.tipo === 'efectivo' ? 'Efectivo' : 'Transferencia'} — {acc.nombre}
                {acc.activa === false ? ' (Inactiva)' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Monto
          </span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            placeholder="0.00"
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            required
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Fecha
          </span>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            required
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Descripción
          </span>
          <input
            type="text"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Opcional"
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </label>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="p-md rounded-md bg-error-container text-on-error-container font-body text-body-md"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-sm">
        {isEditing && (
          <button
            type="button"
            disabled={submitting}
            onClick={() => onCancelEdit && onCancelEdit()}
            className="inline-flex items-center justify-center min-h-12 px-lg py-md rounded-md bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-body text-label-lg transition-colors duration-[120ms] ease-state-change cursor-pointer"
          >
            Cancelar
          </button>
        )}

        <button
          type="submit"
          disabled={submitting || !cuentaId || !categoriaId}
          className="inline-flex items-center justify-center gap-sm min-h-12 px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:bg-primary-container disabled:opacity-60 transition-colors duration-[120ms] ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            {isEditing ? 'save' : 'add'}
          </span>
          <span>
            {submitting
              ? 'Guardando...'
              : isEditing
                ? 'Guardar cambios'
                : 'Guardar movimiento'}
          </span>
        </button>
      </div>
    </form>
  );
}

export default MovementForm;
