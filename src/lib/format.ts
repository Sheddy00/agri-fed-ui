const money = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })

/** Montant en ariary : « 250 000 Ar ». */
export const formatMoney = (value: number | null | undefined) => `${money.format(value ?? 0)} Ar`

export const formatPercent = (value: number | null | undefined) =>
  value === null || value === undefined ? '—' : `${value.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const [year, month, day] = iso.split('-').map(Number)
  return dateFormat.format(new Date(year, month - 1, day))
}

/** Date du jour au format AAAA-MM-JJ, dans le fuseau du navigateur. */
export function today(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export const fullName = (person: { firstName?: string | null; lastName?: string | null }) =>
  [person.firstName, person.lastName].filter(Boolean).join(' ') || '—'
