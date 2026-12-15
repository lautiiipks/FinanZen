import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

/** Traduce los mensajes de error de Supabase Auth a español claro para el usuario. */
const translateAuthError = (error) => {
  const raw = (error?.message || '').toLowerCase();
  const code = (error?.code || '').toLowerCase();

  if (raw.includes('invalid login credentials') || code === 'invalid_credentials') {
    return 'Email o contraseña incorrectos.';
  }
  if (raw.includes('email not confirmed') || code === 'email_not_confirmed') {
    return 'Tenés que confirmar tu email antes de iniciar sesión. Revisá tu casilla.';
  }
  if (raw.includes('user already registered') || code === 'user_already_exists') {
    return 'Ya existe una cuenta registrada con ese email.';
  }
  if (raw.includes('password should be at least') || code === 'weak_password') {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (
    raw.includes('unable to validate email address') ||
    raw.includes('invalid email') ||
    code === 'validation_failed'
  ) {
    return 'Ingresá un email válido.';
  }
  if (raw.includes('rate limit') || code === 'over_email_send_rate_limit') {
    return 'Se realizaron demasiados intentos. Esperá unos minutos e intentá de nuevo.';
  }
  if (raw.includes('signup is disabled') || code === 'signup_disabled') {
    return 'El registro de nuevas cuentas está deshabilitado.';
  }
  if (
    raw.includes('otp_expired') ||
    raw.includes('email link is invalid or has expired') ||
    code === 'otp_expired'
  ) {
    return 'El enlace de confirmación venció o ya fue utilizado. Volvé a registrarte o iniciá sesión.';
  }

  return 'Ocurrió un error al autenticar. Verificá tus datos e intentá de nuevo.';
};

/** Página de inicio de sesión y registro con Supabase Auth. */
function LoginPage() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // Muestra errores si el usuario vuelve desde un link de confirmación vencido o inválido
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const authErrCode = searchParams.get('error_code') || hashParams.get('error_code');
    const authErrDesc =
      searchParams.get('error_description') || hashParams.get('error_description');
    const authErr = searchParams.get('error') || hashParams.get('error');

    if (authErr || authErrCode || authErrDesc) {
      setError(
        translateAuthError({
          code: authErrCode || authErr,
          message: authErrDesc || authErr
        })
      );
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  if (!loading && session) {
    return <Navigate to="/movimientos" replace />;
  }

  const isSignup = mode === 'signup';

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfoMessage('');
  };

  /** Ejecuta signInWithPassword o signUp según el modo activo. */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setSubmitting(true);

    const trimmedEmail = email.trim();

    try {
      if (isSignup) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`
          }
        });

        if (authError) {
          setError(translateAuthError(authError));
          return;
        }

        if (!data?.session) {
          setInfoMessage(
            'Te enviamos un correo de confirmación. Revisá tu casilla y confirmá tu email para poder ingresar.'
          );
          setPassword('');
          return;
        }

        navigate('/movimientos', { replace: true });
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password
        });

        if (authError) {
          setError(translateAuthError(authError));
          return;
        }

        navigate('/movimientos', { replace: true });
      }
    } catch {
      setError('No se pudo conectar con el servicio de autenticación. Intentá de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body flex items-center justify-center px-lg py-xl">
      <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-xl p-xl md:p-2xl flex flex-col gap-xl">
        {/* Marca */}
        <div className="flex flex-col gap-sm">
          <div className="flex items-center gap-md">
            <span
              className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-title-lg">
                account_balance_wallet
              </span>
            </span>
            <span className="font-headline text-headline-md text-on-surface">
              FinanZen
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            {isSignup
              ? 'Creá tu cuenta para registrar tus movimientos y cuentas.'
              : 'Ingresá con tu cuenta para ver y administrar tus finanzas.'}
          </p>
        </div>

        {/* Selector Iniciar sesión / Crear cuenta */}
        <div
          className="grid grid-cols-2 gap-sm bg-surface-container-low p-xs rounded-lg"
          role="group"
          aria-label="Modo de acceso"
        >
          <button
            type="button"
            aria-pressed={!isSignup}
            onClick={() => handleModeChange('login')}
            className={`min-h-10 px-md py-sm rounded-md font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer ${
              !isSignup
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            aria-pressed={isSignup}
            onClick={() => handleModeChange('signup')}
            className={`min-h-10 px-md py-sm rounded-md font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer ${
              isSignup
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-md">
          <fieldset disabled={submitting} className="flex flex-col gap-md border-0 p-0 m-0">
            <label className="flex flex-col gap-xs">
              <span className="font-body text-label-md text-on-surface-variant">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="tu@email.com"
                className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                required
              />
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-body text-label-md text-on-surface-variant">
                Contraseña
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                className="min-h-12 px-md py-sm rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                required
              />
            </label>
          </fieldset>

          {error && (
            <div
              role="alert"
              className="p-md rounded-md bg-error-container text-on-error-container font-body text-body-md flex items-start gap-sm"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                error
              </span>
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              aria-live="polite"
              className="p-md rounded-md bg-primary-soft text-on-primary-soft border border-primary/20 font-body text-body-md flex items-start gap-sm"
            >
              <span
                className="material-symbols-outlined text-title-md shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                mark_email_read
              </span>
              <span>{infoMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-sm min-h-12 px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:bg-primary-container disabled:opacity-60 transition-colors duration-[120ms] ease-state-change cursor-pointer mt-xs"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {isSignup ? 'person_add' : 'login'}
            </span>
            <span>
              {submitting
                ? isSignup
                  ? 'Creando cuenta...'
                  : 'Ingresando...'
                : isSignup
                  ? 'Crear cuenta'
                  : 'Ingresar'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
