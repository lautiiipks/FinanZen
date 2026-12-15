import { createContext, useContext, useEffect, useState } from 'react';
import supabase, { missingSupabaseEnvVars } from '../lib/supabase.js';

const AuthContext = createContext(null);

/** Provee la sesión de Supabase Auth sincronizada mediante getSession y onAuthStateChange. */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;

    const initSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted) {
          setSession(data?.session ?? null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession ?? null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  /** Cierra la sesión actual en Supabase Auth. */
  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  if (!supabase) {
    return (
      <div className="min-h-screen bg-surface text-on-surface font-body flex items-center justify-center px-lg py-xl">
        <div
          role="alert"
          className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-xl p-xl flex flex-col gap-md"
        >
          <div className="flex items-center gap-sm text-error">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              error
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              Falta configurar Supabase en el frontend
            </h1>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Definí las siguientes variables de entorno en{' '}
            <code className="font-mono text-mono-sm">frontend/.env</code> (y en tu
            hosting de deploy) y reiniciá/redeployá la aplicación:
          </p>
          <ul className="bg-error-container text-on-error-container rounded-lg p-md font-mono text-mono-sm flex flex-col gap-xs">
            {missingSupabaseEnvVars.map((envName) => (
              <li key={envName}>{envName}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signOut
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Hook para consumir el estado de autenticación desde cualquier componente. */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return context;
}
