import { Banknote, Landmark, Smartphone } from 'lucide-react'
import { useAccounts, useTransactions } from '../../api/hooks'
import type { AccountType, Collectivity } from '../../api/types'
import { PeriodPicker } from '../../components/PeriodPicker'
import { Badge, Card, CardTitle, Empty, ErrorState, Loading, Table, Td } from '../../components/ui'
import { formatDate, formatMoney, fullName } from '../../lib/format'
import { ACCOUNT_TYPES, PAYMENT_METHODS, PROVIDERS } from '../../lib/labels'
import type { Period } from '../../lib/period'

const ICONS: Record<AccountType, typeof Banknote> = { CASH: Banknote, BANK: Landmark, MOBILE_MONEY: Smartphone }

export function TreasuryTab({
  collectivity,
  period,
  onPeriod,
}: {
  collectivity: Collectivity
  period: Period
  onPeriod: (from: string, to: string) => void
}) {
  const accounts = useAccounts(collectivity.id, period.to)
  const transactions = useTransactions(collectivity.id, period.from, period.to)
  const names = new Map(collectivity.members.map((m) => [m.id, fullName(m)]))
  const total = (accounts.data ?? []).reduce((sum, a) => sum + Number(a.balance), 0)
  const credits = (transactions.data ?? []).filter((t) => t.type === 'CREDIT').reduce((s, t) => s + Number(t.amount), 0)

  return (
    <div className="space-y-6">
      <PeriodPicker from={period.from} to={period.to} onChange={onPeriod} />
      <Card>
        <CardTitle title="Comptes" subtitle={`Soldes au ${formatDate(period.to)} · total ${formatMoney(total)}`} />
        {accounts.isPending ? (
          <Loading />
        ) : accounts.isError ? (
          <ErrorState error={accounts.error} />
        ) : accounts.data.length === 0 ? (
          <Empty>Aucun compte.</Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {accounts.data.map((a) => {
              const Icon = ICONS[a.type]
              return (
                <div key={a.id} className="rounded-xl border border-line bg-surface-2/60 p-4">
                  <p className="flex items-center gap-2 text-sm text-muted">
                    <Icon className="size-4 text-accent" />
                    {ACCOUNT_TYPES[a.type]}
                  </p>
                  <p className="mt-2 font-mono text-xl font-semibold text-fg">{formatMoney(Number(a.balance))}</p>
                  <p className="mt-1 truncate text-xs text-muted">
                    {a.type === 'BANK' && `${a.bankName ?? ''} · ${a.accountNumber ?? ''}`}
                    {a.type === 'MOBILE_MONEY' && `${a.provider ? PROVIDERS[a.provider] : ''} · ${a.phoneNumber ?? ''}`}
                    {a.type === 'CASH' && (a.holderName ?? 'Caisse')}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <Card>
        <CardTitle
          title="Transactions"
          subtitle={`Du ${formatDate(period.from)} au ${formatDate(period.to)} · ${formatMoney(credits)} encaissés`}
        />
        {transactions.isPending ? (
          <Loading />
        ) : transactions.isError ? (
          <ErrorState error={transactions.error} />
        ) : transactions.data.length === 0 ? (
          <Empty>Aucune transaction sur la période.</Empty>
        ) : (
          <Table head={['Date', 'Membre', 'Moyen', 'Compte', 'Montant']}>
            {transactions.data.map((t) => (
              <tr key={t.id}>
                <Td className="whitespace-nowrap text-muted">{formatDate(t.createdAt)}</Td>
                <Td className="text-fg">{t.memberId ? (names.get(t.memberId) ?? t.memberId) : (t.label ?? '—')}</Td>
                <Td className="text-muted">{t.method ? PAYMENT_METHODS[t.method] : '—'}</Td>
                <Td className="font-mono text-xs text-muted">{t.accountId}</Td>
                <Td>
                  <Badge tone={t.type === 'CREDIT' ? 'green' : 'pink'}>
                    {t.type === 'CREDIT' ? '+' : '−'} {formatMoney(Number(t.amount))}
                  </Badge>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  )
}
