import { AlertTriangle, Loader2, Lock } from 'lucide-react'
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useIsAdmin } from '../auth/useAuth'
import { errorMessage } from '../lib/errors'
import { cx } from '../lib/cx'

type Variant = 'primary' | 'secondary' | 'ghost'

export function Button({
  variant = 'secondary',
  className,
  loading,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-brand text-white',
        variant === 'secondary' && 'border border-line bg-surface-2 text-fg hover:border-primary hover:text-primary',
        variant === 'ghost' && 'text-muted hover:bg-surface-2 hover:text-fg',
        className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  )
}

/** Bouton d'écriture : actif pour l'administrateur, verrouillé (avec explication) pour les visiteurs. */
export function AdminButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const isAdmin = useIsAdmin()
  if (isAdmin) {
    return (
      <Button variant="primary" {...props}>
        {children}
      </Button>
    )
  }
  return (
    <Button disabled title="Réservé à l'administrateur : connectez-vous pour modifier les données">
      <Lock className="size-3.5" />
      {children}
    </Button>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('rounded-2xl border border-line bg-surface/80 p-5 backdrop-blur', className)}>{children}</section>
}

export function CardTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-semibold text-fg">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="neon-text text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

export function Stat({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode }) {
  return (
    <Card className="border-brand-hover p-4">
      <div className="flex items-center justify-between text-sm text-muted">
        {label}
        <span className="text-primary">{icon}</span>
      </div>
      <p className="mt-2 font-mono text-xl font-semibold text-fg sm:text-2xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </Card>
  )
}

const BADGE = {
  violet: 'border-violet/40 bg-violet/10 text-violet',
  blue: 'border-ok/40 bg-ok/10 text-[#7cc0ff]',
  pink: 'border-late/40 bg-late/10 text-pink',
  green: 'border-success/40 bg-success/10 text-success',
  gray: 'border-line bg-surface-2 text-muted',
}

export function Badge({ tone = 'gray', children }: { tone?: keyof typeof BADGE; children: ReactNode }) {
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium', BADGE[tone])}>
      {children}
    </span>
  )
}

export function Label({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-fg">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-sm text-muted" role="status">
      <Loader2 className="size-6 animate-spin text-primary" />
      {label}
      {slow && (
        <p className="max-w-sm text-center text-xs">
          L'API est hébergée gratuitement et se met en veille : le premier chargement peut prendre jusqu'à une minute.
        </p>
      )}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-danger/40 bg-danger/5 px-4 py-8 text-center text-sm">
      <AlertTriangle className="size-6 text-danger" />
      <p className="text-fg">{errorMessage(error)}</p>
      {onRetry && <Button onClick={onRetry}>Réessayer</Button>}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">{children}</p>
}

export function FormError({ error }: { error: unknown }) {
  if (!error) return null
  return (
    <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-fg" role="alert">
      {errorMessage(error)}
    </p>
  )
}

/** Tableau responsive : défile horizontalement sur petit écran. */
export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs tracking-wide text-muted uppercase">
            {head.map((cell, i) => (
              <th key={i} className="px-3 py-2 font-medium first:pl-0 last:pr-0">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">{children}</tbody>
      </table>
    </div>
  )
}

export const Td = ({ className, children }: { className?: string; children: ReactNode }) => (
  <td className={cx('px-3 py-2.5 align-middle first:pl-0 last:pr-0', className)}>{children}</td>
)
