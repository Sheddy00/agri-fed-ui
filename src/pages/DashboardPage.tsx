import { Building2, CheckCircle2, Users, Wallet } from 'lucide-react'
import { lazy, Suspense, useMemo } from 'react'
import { Link } from 'react-router'
import { useAllAccounts, useCollectivities, useFederationStatistics } from '../api/hooks'
import { PeriodPicker } from '../components/PeriodPicker'
import { Badge, Card, CardTitle, ErrorState, Loading, PageHeader, Stat, Table, Td } from '../components/ui'
import { collectivityLabel, shortLabel } from '../lib/collectivity'
import { formatDate, formatMoney, formatPercent } from '../lib/format'
import { usePeriod } from '../lib/period'

// La bibliothèque de graphiques n'est chargée qu'avec cette page.
const UpToDateChart = lazy(() => import('../components/charts').then((m) => ({ default: m.UpToDateChart })))

export function DashboardPage() {
  const [period, setPeriod] = usePeriod()
  const collectivities = useCollectivities()
  const stats = useFederationStatistics(period.from, period.to)
  const ids = useMemo(() => (collectivities.data ?? []).map((c) => c.id), [collectivities.data])
  const accounts = useAllAccounts(ids, period.to)

  const totals = useMemo(() => {
    const rows = stats.data ?? []
    const active = rows.reduce((sum, r) => sum + r.activeMembersCount, 0)
    const upToDate = rows.reduce((sum, r) => sum + r.upToDateMembersCount, 0)
    const newcomers = rows.reduce((sum, r) => sum + r.newMembersCount, 0)
    return { active, upToDate, newcomers, pct: active ? Math.round((upToDate / active) * 10000) / 100 : null }
  }, [stats.data])

  const balance = (accounts.data ?? []).reduce((sum, a) => sum + Number(a.balance), 0)
  const unnamed = (collectivities.data ?? []).filter((c) => !c.name).length
  const cityById = new Map((collectivities.data ?? []).map((c) => [c.id, c.city]))

  return (
    <>
      <PageHeader
        title="Tableau de bord de la fédération"
        subtitle={`Situation du ${formatDate(period.from)} au ${formatDate(period.to)}`}
        action={<PeriodPicker from={period.from} to={period.to} onChange={setPeriod} />}
      />

      {stats.isPending || collectivities.isPending ? (
        <Loading />
      ) : stats.isError || collectivities.isError ? (
        <ErrorState error={stats.error ?? collectivities.error} onRetry={() => void stats.refetch()} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat
              label="Collectivités"
              value={collectivities.data.length}
              hint={unnamed ? `${unnamed} en attente de numéro et de nom` : 'Toutes numérotées et nommées'}
              icon={<Building2 className="size-4" />}
            />
            <Stat
              label="Membres actifs"
              value={totals.active}
              hint={`${totals.newcomers} adhésion(s) sur la période`}
              icon={<Users className="size-4" />}
            />
            <Stat
              label="À jour de cotisation"
              value={formatPercent(totals.pct)}
              hint={`${totals.upToDate} membre(s) sur ${totals.active}`}
              icon={<CheckCircle2 className="size-4" />}
            />
            <Stat
              label="Trésorerie totale"
              value={accounts.isPending ? '…' : formatMoney(balance)}
              hint={`Soldes cumulés au ${formatDate(period.to)}`}
              icon={<Wallet className="size-4" />}
            />
          </div>

          <Card>
            <CardTitle
              title="Membres à jour de cotisation"
              subtitle="Membres actifs de chaque collectivité, selon les cotisations dues sur la période"
            />
            {stats.data.length ? (
              <Suspense fallback={<Loading label="Chargement du graphique…" />}>
                <UpToDateChart
                  rows={stats.data.map((s) => ({
                    label: shortLabel(s),
                    upToDate: s.upToDateMembersCount,
                    late: s.activeMembersCount - s.upToDateMembersCount,
                  }))}
                />
              </Suspense>
            ) : (
              <p className="text-sm text-muted">Aucune collectivité.</p>
            )}
          </Card>

          <Card>
            <CardTitle title="Détail par collectivité" subtitle="Cliquez sur une collectivité pour ouvrir sa fiche" />
            <Table head={['Collectivité', 'Localité', 'Actifs', 'À jour', '%', 'Nouveaux', 'Assiduité']}>
              {stats.data.map((s) => (
                <tr key={s.collectivityId} className="hover:bg-surface-2/50">
                  <Td>
                    <Link to={`/collectivites/${s.collectivityId}`} className="font-medium text-fg hover:text-primary">
                      {collectivityLabel(s)}
                    </Link>
                  </Td>
                  <Td className="text-muted">{cityById.get(s.collectivityId) ?? '—'}</Td>
                  <Td className="font-mono">{s.activeMembersCount}</Td>
                  <Td className="font-mono">{s.upToDateMembersCount}</Td>
                  <Td>
                    <Badge tone={(s.upToDateMembersPercentage ?? 0) >= 50 ? 'blue' : 'pink'}>
                      {formatPercent(s.upToDateMembersPercentage)}
                    </Badge>
                  </Td>
                  <Td className="font-mono">{s.newMembersCount}</Td>
                  <Td className="text-muted">{formatPercent(s.globalAttendanceRate)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
      )}
    </>
  )
}
