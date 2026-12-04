import { Mail, Phone, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { usePayments } from '../../api/hooks'
import type { Collectivity, Member } from '../../api/types'
import { useIsAdmin } from '../../auth/useAuth'
import { AdmissionForm } from '../../components/forms/AdmissionForm'
import { PaymentForm } from '../../components/forms/PaymentForm'
import { Modal } from '../../components/Modal'
import { AdminButton, Badge, Card, CardTitle, Empty, ErrorState, Loading, Table, Td } from '../../components/ui'
import { formatDate, formatMoney, fullName } from '../../lib/format'
import { GENDERS, PAYMENT_METHODS, POSITION_ORDER, POSITIONS } from '../../lib/labels'

function MemberDetail({ member }: { member: Member }) {
  const isAdmin = useIsAdmin()
  const payments = usePayments(member.id)
  const own = (payments.data ?? []).filter((p) => p.collectivityId === member.collectivityId)
  const total = own.reduce((sum, p) => sum + Number(p.amount), 0)

  return (
    <div className="space-y-5">
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {[
          ['Poste', POSITIONS[member.position]],
          ['Adhésion', formatDate(member.joinDate)],
          ['Naissance', formatDate(member.birthDate)],
          ['Genre', member.gender ? GENDERS[member.gender] : '—'],
          ['Métier', member.job ?? '—'],
          ['Adresse', member.address ?? '—'],
          ['Téléphone', member.phone ?? '—'],
          ['E-mail', member.email ?? '—'],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 border-b border-line/50 py-1">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right text-fg">{value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <p className="mb-2 flex items-baseline justify-between text-sm font-medium">
          Paiements dans cette collectivité <span className="font-mono text-muted">{formatMoney(total)}</span>
        </p>
        {payments.isPending ? (
          <Loading />
        ) : payments.isError ? (
          <ErrorState error={payments.error} />
        ) : own.length === 0 ? (
          <Empty>Aucun paiement enregistré.</Empty>
        ) : (
          <ul className="divide-y divide-line/60 text-sm">
            {own.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 py-2">
                <span className="text-muted">
                  {formatDate(p.paymentDate)} · {PAYMENT_METHODS[p.method]}
                </span>
                <span className="font-mono text-fg">{formatMoney(Number(p.amount))}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isAdmin && <PaymentForm memberId={member.id} collectivityId={member.collectivityId} onDone={() => void payments.refetch()} />}
    </div>
  )
}

export function MembersTab({ collectivity }: { collectivity: Collectivity }) {
  const [selected, setSelected] = useState<Member | null>(null)
  const [admitting, setAdmitting] = useState(false)
  const members = [...collectivity.members].sort(
    (a, b) => POSITION_ORDER.indexOf(a.position) - POSITION_ORDER.indexOf(b.position) || a.lastName.localeCompare(b.lastName),
  )

  return (
    <Card>
      <CardTitle
        title={`Membres (${members.length})`}
        subtitle="Cliquez sur un membre pour voir sa fiche et ses paiements"
        action={
          <AdminButton onClick={() => setAdmitting(true)}>
            <UserPlus className="size-4" /> Admettre un membre
          </AdminButton>
        }
      />
      {members.length === 0 ? (
        <Empty>Aucun membre.</Empty>
      ) : (
        <Table head={['Membre', 'Poste', 'Adhésion', 'Contact', 'Statut']}>
          {members.map((m) => (
            <tr key={m.id} onClick={() => setSelected(m)} className="cursor-pointer hover:bg-surface-2/50">
              <Td>
                <p className="font-medium text-fg">{fullName(m)}</p>
                <p className="font-mono text-xs text-muted">{m.id}</p>
              </Td>
              <Td>
                <Badge tone={m.position === 'JUNIOR' ? 'gray' : m.position === 'CONFIRMED' ? 'blue' : 'violet'}>
                  {POSITIONS[m.position]}
                </Badge>
              </Td>
              <Td className="text-muted">{formatDate(m.joinDate)}</Td>
              <Td className="text-xs text-muted">
                {m.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3" /> {m.phone}
                  </span>
                )}
                {m.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="size-3" /> {m.email}
                  </span>
                )}
              </Td>
              <Td>{m.status === 'ACTIVE' ? <Badge tone="green">Actif</Badge> : <Badge>Démissionnaire</Badge>}</Td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={selected !== null} title={selected ? fullName(selected) : ''} onClose={() => setSelected(null)}>
        {selected && <MemberDetail member={selected} />}
      </Modal>
      <Modal open={admitting} title="Admettre un nouveau membre" onClose={() => setAdmitting(false)}>
        <AdmissionForm collectivityId={collectivity.id} onDone={() => setAdmitting(false)} />
      </Modal>
    </Card>
  )
}
