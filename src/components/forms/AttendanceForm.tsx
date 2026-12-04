import { useState, type FormEvent } from 'react'
import { api } from '../../api/client'
import { useWrite } from '../../api/hooks'
import type { Activity, Attendance, AttendanceStatus, Member } from '../../api/types'
import { fullName } from '../../lib/format'
import { ATTENDANCE, POSITIONS } from '../../lib/labels'
import { useToast } from '../Toast'
import { Button, FormError } from '../ui'

/** F : saisie des présences. Une présence enregistrée est définitive (409 si on la rejoue). */
export function AttendanceForm({
  activity,
  members,
  recorded,
  onDone,
}: {
  activity: Activity
  members: Member[]
  recorded: Attendance[]
  onDone: () => void
}) {
  const notify = useToast()
  const done = new Map(recorded.map((a) => [a.memberId, a]))
  const concerned = members.filter(
    (m) => m.status === 'ACTIVE' && (!activity.targetPosition || m.position === activity.targetPosition),
  )
  const [entries, setEntries] = useState<Record<string, { status: AttendanceStatus | ''; reason: string }>>({})
  const mutation = useWrite((body: Parameters<typeof api.recordAttendance>[2]) =>
    api.recordAttendance(activity.collectivityId, activity.id, body),
  )

  const set = (memberId: string, patch: Partial<{ status: AttendanceStatus | ''; reason: string }>) =>
    setEntries({ ...entries, [memberId]: { ...(entries[memberId] ?? { status: '', reason: '' }), ...patch } })

  const toSend = Object.entries(entries).filter(([, e]) => e.status)

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate(
      toSend.map(([memberId, e]) => ({
        memberId,
        status: e.status as AttendanceStatus,
        reason: e.status === 'EXCUSED' ? e.reason.trim() : undefined,
      })),
      {
        onSuccess: (saved) => {
          notify('success', `${saved.length} présence(s) enregistrée(s).`)
          onDone()
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted">
        Une présence enregistrée ne peut plus être modifiée. Seuls les membres pour lesquels vous choisissez un statut sont envoyés.
      </p>
      <ul className="divide-y divide-line/60">
        {concerned.map((m) => {
          const existing = done.get(m.id)
          const entry = entries[m.id]
          return (
            <li key={m.id} className="flex flex-wrap items-center gap-3 py-2.5">
              <div className="min-w-40 flex-1">
                <p className="text-sm text-fg">{fullName(m)}</p>
                <p className="text-xs text-muted">{POSITIONS[m.position]}</p>
              </div>
              {existing ? (
                <span className="text-xs text-muted">Déjà saisi : {ATTENDANCE[existing.status]}</span>
              ) : (
                <>
                  <select
                    className="field w-36"
                    value={entry?.status ?? ''}
                    onChange={(e) => set(m.id, { status: e.target.value as AttendanceStatus | '' })}
                    aria-label={`Statut de ${fullName(m)}`}
                  >
                    <option value="">—</option>
                    {Object.entries(ATTENDANCE).map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </select>
                  {entry?.status === 'EXCUSED' && (
                    <input
                      className="field w-48"
                      placeholder="Motif"
                      value={entry.reason}
                      onChange={(e) => set(m.id, { reason: e.target.value })}
                      required
                    />
                  )}
                </>
              )}
            </li>
          )
        })}
      </ul>
      <FormError error={mutation.error} />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={mutation.isPending} disabled={toSend.length === 0}>
          Enregistrer {toSend.length ? `(${toSend.length})` : ''}
        </Button>
      </div>
    </form>
  )
}
