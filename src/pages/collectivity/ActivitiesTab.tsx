import { CalendarPlus, ClipboardCheck } from 'lucide-react'
import { useState } from 'react'
import { useActivities, useAttendance } from '../../api/hooks'
import type { AttendanceStatus, Collectivity } from '../../api/types'
import { ActivityForm } from '../../components/forms/ActivityForm'
import { AttendanceForm } from '../../components/forms/AttendanceForm'
import { Modal } from '../../components/Modal'
import { AdminButton, Badge, Card, CardTitle, Empty, ErrorState, Loading } from '../../components/ui'
import { cx } from '../../lib/cx'
import { formatDate } from '../../lib/format'
import { ACTIVITY_TYPES, ATTENDANCE, POSITIONS } from '../../lib/labels'

const FILTERS: Array<AttendanceStatus | undefined> = [undefined, 'PRESENT', 'ABSENT', 'EXCUSED']

export function ActivitiesTab({ collectivity }: { collectivity: Collectivity }) {
  const activities = useActivities(collectivity.id)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<AttendanceStatus | undefined>()
  const [creating, setCreating] = useState(false)
  const [recording, setRecording] = useState(false)
  const selected = activities.data?.find((a) => a.id === selectedId) ?? activities.data?.[0] ?? null
  const attendance = useAttendance(collectivity.id, selected?.id ?? null, filter)
  const allAttendance = useAttendance(collectivity.id, selected?.id ?? null)

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
      <Card>
        <CardTitle
          title="Activités"
          action={
            <AdminButton onClick={() => setCreating(true)} aria-label="Nouvelle activité">
              <CalendarPlus className="size-4" />
            </AdminButton>
          }
        />
        {activities.isPending ? (
          <Loading />
        ) : activities.isError ? (
          <ErrorState error={activities.error} />
        ) : activities.data.length === 0 ? (
          <Empty>Aucune activité.</Empty>
        ) : (
          <ul className="space-y-2">
            {activities.data.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(a.id)}
                  className={cx(
                    'w-full rounded-xl border px-3 py-2.5 text-left transition',
                    selected?.id === a.id ? 'border-primary bg-surface-2' : 'border-line hover:border-primary/60',
                  )}
                >
                  <p className="text-sm font-medium text-fg">{a.label}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatDate(a.date)} · {ACTIVITY_TYPES[a.type]}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        {!selected ? (
          <Empty>Sélectionnez une activité pour voir la fiche de présence.</Empty>
        ) : (
          <>
            <CardTitle
              title={selected.label}
              subtitle={`${formatDate(selected.date)} · ${ACTIVITY_TYPES[selected.type]}${
                selected.targetPosition ? ` · réservée aux ${POSITIONS[selected.targetPosition].toLowerCase()}s` : ''
              }${selected.attendanceMandatory ? ' · présence obligatoire' : ''}`}
              action={
                <AdminButton onClick={() => setRecording(true)}>
                  <ClipboardCheck className="size-4" /> Saisir les présences
                </AdminButton>
              }
            />
            <div className="mb-4 flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f ?? 'ALL'}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={cx(
                    'rounded-full border px-3 py-1 text-xs transition',
                    filter === f ? 'border-primary bg-primary/15 text-fg' : 'border-line text-muted hover:text-fg',
                  )}
                >
                  {f ? ATTENDANCE[f] : 'Tous'}
                </button>
              ))}
            </div>
            {attendance.isPending ? (
              <Loading />
            ) : attendance.isError ? (
              <ErrorState error={attendance.error} />
            ) : attendance.data.length === 0 ? (
              <Empty>Aucune présence enregistrée{filter ? ' pour ce statut' : ''}.</Empty>
            ) : (
              <ul className="divide-y divide-line/60 text-sm">
                {attendance.data.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span className="text-fg">
                      {a.firstName} {a.lastName}
                      {a.visitor && <span className="ml-2 text-xs text-muted">(visiteur)</span>}
                    </span>
                    <span className="flex items-center gap-2">
                      {a.reason && <span className="text-xs text-muted">{a.reason}</span>}
                      <Badge tone={a.status === 'PRESENT' ? 'green' : a.status === 'ABSENT' ? 'pink' : 'gray'}>
                        {ATTENDANCE[a.status]}
                      </Badge>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Card>

      <Modal open={creating} title="Nouvelle activité" onClose={() => setCreating(false)}>
        <ActivityForm collectivityId={collectivity.id} onDone={() => setCreating(false)} />
      </Modal>
      <Modal open={recording && selected !== null} title="Saisir les présences" onClose={() => setRecording(false)}>
        {selected && (
          <AttendanceForm
            activity={selected}
            members={collectivity.members}
            recorded={allAttendance.data ?? []}
            onDone={() => setRecording(false)}
          />
        )}
      </Modal>
    </div>
  )
}
