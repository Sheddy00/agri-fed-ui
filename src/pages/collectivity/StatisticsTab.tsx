import { CheckCircle2, Clock } from 'lucide-react'
import { useCollectivityStatistics } from '../../api/hooks'
import { PeriodPicker } from '../../components/PeriodPicker'
import { Badge, Card, CardTitle, ErrorState, Loading, Stat, Table, Td } from '../../components/ui'
import { formatMoney, formatPercent } from '../../lib/format'
import { POSITIONS } from '../../lib/labels'
import type { Period } from '../../lib/period'

export function StatisticsTab({
  collectivityId,
  period,
  onPeriod,
}: {
  collectivityId: string
  period: Period
  onPeriod: (from: string, to: string) => void
}) {
  const stats = useCollectivityStatistics(collectivityId, period.from, period.to)
  const rows = stats.data?.members ?? []
  const due = rows.reduce((s, m) => s + Number(m.dueAmount), 0)
  const collected = rows.reduce((s, m) => s + Number(m.collectedAmount), 0)
  const unpaid = rows.reduce((s, m) => s + Number(m.potentialUnpaidAmount), 0)
  const upToDate = rows.filter((m) => m.upToDate).length

  return (
    <div className="space-y-6">
      <PeriodPicker from={period.from} to={period.to} onChange={onPeriod} />
      {stats.isPending ? (
        <Loading />
      ) : stats.isError ? (
        <ErrorState error={stats.error} onRetry={() => void stats.refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Montant dû" value={formatMoney(due)} />
            <Stat label="Encaissé" value={formatMoney(collected)} />
            <Stat label="Reste à percevoir" value={formatMoney(unpaid)} />
            <Stat label="Membres à jour" value={`${upToDate} / ${rows.length}`} />
          </div>
          <Card>
            <CardTitle title="Situation de chaque membre" subtitle="Cotisations dues sur la période et taux d'assiduité aux activités" />
            <Table head={['Membre', 'Poste', 'Dû', 'Encaissé', 'Reste', 'Situation', 'Assiduité']}>
              {rows.map((m) => (
                <tr key={m.memberId}>
                  <Td className="font-medium text-fg">
                    {m.firstName} {m.lastName}
                  </Td>
                  <Td className="text-muted">{POSITIONS[m.position]}</Td>
                  <Td className="font-mono">{formatMoney(Number(m.dueAmount))}</Td>
                  <Td className="font-mono">{formatMoney(Number(m.collectedAmount))}</Td>
                  <Td className="font-mono">{formatMoney(Number(m.potentialUnpaidAmount))}</Td>
                  <Td>
                    {m.upToDate ? (
                      <Badge tone="blue">
                        <CheckCircle2 className="size-3" /> À jour
                      </Badge>
                    ) : (
                      <Badge tone="pink">
                        <Clock className="size-3" /> En retard
                      </Badge>
                    )}
                  </Td>
                  <Td className="text-muted">{formatPercent(m.attendanceRate)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </>
      )}
    </div>
  )
}
