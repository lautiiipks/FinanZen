import { useEffect, useState } from 'react';
import { create, update } from '../services/accounts.service.js';
import { ACCOUNT_TYPES, MOCK_USER_ID } from '../constants/catalogs.js';

/** Formulario para registrar o editar cuentas según el modelo de datos. */
function AccountForm({ editingAccount, onCreated, onCancelEdit }) {
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('efectivo');
  const [activa, setActiva] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(editingAccount);

  /** Restaura los campos del formulario al estado inicial de alta. */
  const resetForm = () => {
    setNombre('');
    setTipo('efectivo');
    setActiva(true);
    setError('');
  };

  // Precarga los datos de la cuenta seleccionada al entrar en modo edición
  useEffect(() => {
    if (editingAccount) {
      setNombre(editingAccount.nombre || '');
      setTipo(editingAccount.tipo || 'efectivo');
      setActiva(editingAccount.activa ?? true);
      setError('');
    } else {
      resetForm();
    }
  }, [editingAccount]);

  /** Crea o actualiza la cuenta según editingAccount y notifica al componente padre. */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        nombre: nombre.trim(),
        tipo,
        activa
      };

      if (isEditing) {
        await update(editingAccount.id, payload);
        resetForm();
        if (onCreated) onCreated('update');
      } else {
        await create({
          usuario_id: MOCK_USER_ID,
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
            ? 'No se pudo actualizar la cuenta'
            : 'No se pudo registrar la cuenta')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg md:p-xl flex flex-col gap-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-col gap-xs">
          <h2 className="font-headline text-headline-md text-on-surface">
            {isEditing ? 'Editar cuenta' : 'Nueva cuenta'}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {isEditing
              ? 'Modificá el nombre, tipo o estado de la cuenta seleccionada.'
              : 'Registrá una cuenta en efectivo o por transferencia.'}
          </p>
        </div>

        {isEditing && (
          <span className="inline-flex items-center px-md py-xs rounded-full bg-secondary-container text-on-secondary-container font-body text-label-sm">
            Modo edición
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Nombre
          </span>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Billetera personal o Banco Nación"
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            required
          />
        </label>

        <label className="flex flex-col gap-xs">
          <span className="font-body text-label-md text-on-surface-variant">
            Tipo (medio de pago)
          </span>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            required
          >
            {ACCOUNT_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="inline-flex items-center gap-sm cursor-pointer w-fit">
        <input
          type="checkbox"
          checked={activa}
          onChange={(e) => setActiva(e.target.checked)}
          className="w-4 h-4 accent-primary rounded border-outline-variant"
        />
        <span className="font-body text-body-md text-on-surface">
          Cuenta activa
        </span>
      </label>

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
          disabled={submitting}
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
                : 'Guardar cuenta'}
          </span>
        </button>
      </div>
    </form>
  );
}

export default AccountForm;
