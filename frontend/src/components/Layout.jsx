import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/movimientos', label: 'Movimientos', icon: 'receipt_long' },
  { to: '/cuentas', label: 'Cuentas', icon: 'account_balance' },
  { to: '/obligaciones', label: 'Obligaciones', icon: 'event_note' }
];

/** Shell de navegación principal basado en el sistema de diseño Stitch de FinanZen. */
function Layout() {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col bg-surface-container-lowest border-r border-outline-variant p-xl min-h-screen sticky top-0">
        <div className="flex flex-col gap-2xl">
          <NavLink to="/movimientos" className="flex items-center gap-md">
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
          </NavLink>

          <nav aria-label="Navegación principal">
            <ul className="flex flex-col gap-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-md px-lg py-md rounded-md font-body text-label-lg transition-colors duration-[120ms] ease-state-change ${
                        isActive
                          ? 'bg-primary-soft text-on-primary-soft'
                          : 'text-on-surface-variant hover:bg-surface-container-low'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className="material-symbols-outlined text-title-lg"
                          style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      {/* Content Column (Desktop Header + Mobile Header + Main) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Header */}
        <header className="hidden md:flex items-center justify-end gap-md bg-surface-container-lowest border-b border-outline-variant px-2xl py-md sticky top-0 z-20">
          {user?.email && (
            <span className="inline-flex items-center gap-xs font-body text-label-md text-on-surface-variant">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                person
              </span>
              <span>{user.email}</span>
            </span>
          )}
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="inline-flex items-center gap-xs min-h-9 px-md py-xs rounded-md bg-surface-container-low text-on-surface-variant hover:bg-error-container hover:text-on-error-container disabled:opacity-60 font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
            <span>{signingOut ? 'Saliendo...' : 'Salir'}</span>
          </button>
        </header>

        {/* Mobile Header */}
        <header className="md:hidden bg-surface-container-lowest border-b border-outline-variant px-lg py-md flex items-center justify-between gap-sm sticky top-0 z-20">
          <NavLink to="/movimientos" className="flex items-center gap-sm shrink-0">
            <span
              className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-title-md">
                account_balance_wallet
              </span>
            </span>
            <span className="font-headline text-title-lg text-on-surface">
              FinanZen
            </span>
          </NavLink>

          <div className="flex items-center gap-sm min-w-0">
            {user?.email && (
              <span className="font-body text-label-sm text-on-surface-variant truncate max-w-[140px]">
                {user.email}
              </span>
            )}
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="inline-flex items-center gap-xs min-h-9 px-md py-xs rounded-md bg-surface-container-low text-on-surface-variant hover:bg-error-container hover:text-on-error-container disabled:opacity-60 font-body text-label-md transition-colors duration-[120ms] ease-state-change cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
              <span>{signingOut ? 'Saliendo...' : 'Salir'}</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-lg py-xl md:p-2xl pb-28 md:pb-2xl">
          <div className="max-w-4xl mx-auto flex flex-col gap-xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegación inferior"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest border-t border-outline-variant"
      >
        <ul className="grid grid-cols-3">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-xs py-sm min-h-14 transition-colors duration-[120ms] ease-state-change ${
                    isActive
                      ? 'text-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className="material-symbols-outlined text-title-lg"
                      style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-body text-label-sm">{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default Layout;
