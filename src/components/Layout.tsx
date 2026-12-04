import { Building2, Eye, LayoutDashboard, LogIn, LogOut, ShieldCheck } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { cx } from '../lib/cx'
import { Logo } from './Logo'

const NAV = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/collectivites', label: 'Collectivités', icon: Building2, end: false },
]

function AccountBox() {
  const { user, logout } = useAuth()
  if (user) {
    return (
      <div className="rounded-xl border border-line bg-surface-2/70 p-3 text-sm">
        <p className="flex items-center gap-2 font-medium text-fg">
          <ShieldCheck className="size-4 text-success" />
          {user.username}
        </p>
        <p className="mt-0.5 text-xs text-muted">{user.role === 'ADMIN' ? 'Administrateur' : 'Lecture seule'}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary"
        >
          <LogOut className="size-3.5" /> Se déconnecter
        </button>
      </div>
    )
  }
  return (
    <div className="rounded-xl border border-line bg-surface-2/70 p-3 text-sm">
      <p className="flex items-center gap-2 font-medium text-fg">
        <Eye className="size-4 text-accent" /> Mode visiteur
      </p>
      <p className="mt-0.5 text-xs text-muted">Toutes les données sont consultables en lecture seule.</p>
      <NavLink to="/connexion" className="mt-2 inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
        <LogIn className="size-3.5" /> Connexion administrateur
      </NavLink>
    </div>
  )
}

export function Layout() {
  const { user } = useAuth()
  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface/85 p-5 backdrop-blur lg:flex">
        <Logo />
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition',
                  isActive ? 'bg-surface-2 text-fg shadow-[inset_2px_0_0_var(--color-primary)]' : 'text-muted hover:text-fg',
                )
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <AccountBox />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        {user ? (
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="size-4 text-success" /> {user.username}
          </span>
        ) : (
          <NavLink to="/connexion" className="flex items-center gap-1.5 text-xs text-primary">
            <LogIn className="size-4" /> Admin
          </NavLink>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-10 lg:pb-12">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-surface/95 backdrop-blur lg:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cx('flex flex-col items-center gap-1 py-2.5 text-[11px]', isActive ? 'text-primary' : 'text-muted')
            }
          >
            <Icon className="size-5" />
            {label}
          </NavLink>
        ))}
        <NavLink
          to="/compte"
          className={({ isActive }) => cx('flex flex-col items-center gap-1 py-2.5 text-[11px]', isActive ? 'text-primary' : 'text-muted')}
        >
          {user ? <ShieldCheck className="size-5" /> : <Eye className="size-5" />}
          {user ? 'Compte' : 'Visiteur'}
        </NavLink>
      </nav>
    </div>
  )
}

/** Page « Compte » sur mobile : même encadré que la barre latérale. */
export function AccountPage() {
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-4 text-xl font-semibold">Compte</h1>
      <AccountBox />
    </div>
  )
}
