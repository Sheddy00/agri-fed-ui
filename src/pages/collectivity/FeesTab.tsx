import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useFees } from '../../api/hooks'
import { FeeForm } from '../../components/forms/FeeForm'
import { Modal } from '../../components/Modal'
import { AdminButton, Badge, Card, CardTitle, Empty, ErrorState, Loading, Table, Td } from '../../components/ui'
import { formatDate, formatMoney } from '../../lib/format'
import { FREQUENCIES } from '../../lib/labels'

export function FeesTab({ collectivityId }: { collectivityId: string }) {
  const fees = useFees(collectivityId)
  const [creating, setCreating] = useState(false)

  return (
    <Card>
      <CardTitle
        title="Cotisations"
        subtitle="Seules les cotisations actives entrent dans le calcul des montants dus"
        action={
          <AdminButton onClick={() => setCreating(true)}>
            <Plus className="size-4" /> Nouvelle cotisation
          </AdminButton>
        }
      />
      {fees.isPending ? (
        <Loading />
      ) : fees.isError ? (
        <ErrorState error={fees.error} onRetry={() => void fees.refetch()} />
      ) : fees.data.length === 0 ? (
        <Empty>Aucune cotisation définie.</Empty>
      ) : (
        <Table head={['Libellé', 'Fréquence', 'Exigible depuis', 'Montant', 'Statut']}>
          {fees.data.map((f) => (
            <tr key={f.id}>
              <Td className="font-medium text-fg">{f.label}</Td>
              <Td className="text-muted">{FREQUENCIES[f.frequency]}</Td>
              <Td className="text-muted">{formatDate(f.eligibleSince)}</Td>
              <Td className="font-mono">{formatMoney(Number(f.amount))}</Td>
              <Td>{f.status === 'ACTIVE' ? <Badge tone="green">Active</Badge> : <Badge>Inactive</Badge>}</Td>
            </tr>
          ))}
        </Table>
      )}
      <Modal open={creating} title="Nouvelle cotisation" onClose={() => setCreating(false)}>
        <FeeForm collectivityId={collectivityId} onDone={() => setCreating(false)} />
      </Modal>
    </Card>
  )
}
