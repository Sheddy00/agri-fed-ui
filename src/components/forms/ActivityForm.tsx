import { useState, type FormEvent } from 'react'
import { api } from '../../api/client'
import { useWrite } from '../../api/hooks'
import type { ActivityType, Position } from '../../api/types'
import { today } from '../../lib/format'
import { ACTIVITY_TYPES, POSITION_ORDER, POSITIONS } from '../../lib/labels'
import { useToast } from '../Toast'
import { Button, FormError, Label } from '../ui'

export function ActivityForm({ collectivityId, onDone }: { collectivityId: string; onDone: () => void }) {
  const notify = useToast()
  const [label, setLabel] = useState('')
  const [type, setType] = useState<ActivityType>('GENERAL_ASSEMBLY')
  const [date, setDate] = useState(today())
  const [mandatory, setMandatory] = useState(true)
  const [target, setTarget] = useState<Position | ''>('')
  const mutation = useWrite((body: Parameters<typeof api.createActivity>[1]) => api.createActivity(collectivityId, body))

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate(
      { label: label.trim(), type, date, attendanceMandatory: mandatory, targetPosition: target || null },
      {
        onSuccess: () => {
          notify('success', 'Activité créée.')
          onDone()
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Label label="Libellé">
        <input className="field" value={label} onChange={(e) => setLabel(e.target.value)} required placeholder="Assemblée générale de juin" />
      </Label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Label label="Type">
          <select className="field" value={type} onChange={(e) => setType(e.target.value as ActivityType)}>
            {Object.entries(ACTIVITY_TYPES).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </Label>
        <Label label="Date">
          <input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Label>
        <Label label="Public visé" hint="Laisser « Tous les membres » pour une activité générale">
          <select className="field" value={target} onChange={(e) => setTarget(e.target.value as Position | '')}>
            <option value="">Tous les membres</option>
            {POSITION_ORDER.map((p) => (
              <option key={p} value={p}>
                {POSITIONS[p]}
              </option>
            ))}
          </select>
        </Label>
        <label className="flex items-center gap-2 self-center text-sm">
          <input type="checkbox" checked={mandatory} onChange={(e) => setMandatory(e.target.checked)} className="size-4 accent-violet" />
          Présence obligatoire
        </label>
      </div>
      <FormError error={mutation.error} />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={mutation.isPending}>
          Créer l'activité
        </Button>
      </div>
    </form>
  )
}
