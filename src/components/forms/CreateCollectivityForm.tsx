import { Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useWrite } from '../../api/hooks'
import { api } from '../../api/client'
import type { Collectivity, Position } from '../../api/types'
import { today } from '../../lib/format'
import { POSITION_ORDER, POSITIONS } from '../../lib/labels'
import { federationMembers, memberOption } from '../../lib/members'
import { useToast } from '../Toast'
import { Button, FormError, Label } from '../ui'

interface Row {
  memberId: string
  position: Position
}

const INITIAL: Row[] = [
  ...(['PRESIDENT', 'VICE_PRESIDENT', 'TREASURER', 'SECRETARY'] as Position[]).map((position) => ({ memberId: '', position })),
  ...Array.from({ length: 6 }, () => ({ memberId: '', position: 'CONFIRMED' as Position })),
]

export function CreateCollectivityForm({ collectivities, onDone }: { collectivities: Collectivity[]; onDone: () => void }) {
  const notify = useToast()
  const navigate = useNavigate()
  const members = federationMembers(collectivities)
  const [city, setCity] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [creationDate, setCreationDate] = useState(today())
  const [rows, setRows] = useState<Row[]>(INITIAL)
  const mutation = useWrite(api.createCollectivity)

  const update = (index: number, patch: Partial<Row>) =>
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  const chosen = new Set(rows.map((r) => r.memberId).filter(Boolean))

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate(
      {
        city: city.trim(),
        specialty: specialty.trim(),
        creationDate,
        foundingMembers: rows.filter((r) => r.memberId).map((r) => ({ existingMemberId: r.memberId, position: r.position })),
      },
      {
        onSuccess: ([created]) => {
          notify('success', 'Collectivité ouverte.')
          onDone()
          navigate(`/collectivites/${created.id}`)
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs text-muted">
        Règles de la fédération : au moins 10 membres fondateurs, les postes de président, vice-président, trésorier et
        secrétaire pourvus une seule fois, et au moins 5 fondateurs membres de la fédération depuis 6 mois ou plus.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Label label="Localité">
          <input className="field" value={city} onChange={(e) => setCity(e.target.value)} required placeholder="Toamasina" />
        </Label>
        <Label label="Spécialité agricole">
          <input className="field" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required placeholder="Vanille" />
        </Label>
        <Label label="Date d'ouverture">
          <input className="field" type="date" value={creationDate} onChange={(e) => setCreationDate(e.target.value)} required />
        </Label>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Membres fondateurs ({chosen.size})</p>
        <div className="space-y-2">
          {rows.map((row, index) => (
            <div key={index} className="flex gap-2">
              <select className="field flex-1" value={row.memberId} onChange={(e) => update(index, { memberId: e.target.value })}>
                <option value="">— Choisir un membre —</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id} disabled={chosen.has(m.id) && m.id !== row.memberId}>
                    {memberOption(m)}
                  </option>
                ))}
              </select>
              <select
                className="field w-40"
                value={row.position}
                onChange={(e) => update(index, { position: e.target.value as Position })}
                aria-label="Poste"
              >
                {POSITION_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {POSITIONS[p]}
                  </option>
                ))}
              </select>
              <Button variant="ghost" onClick={() => setRows(rows.filter((_, i) => i !== index))} aria-label="Retirer">
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button className="mt-2" variant="ghost" onClick={() => setRows([...rows, { memberId: '', position: 'CONFIRMED' }])}>
          <Plus className="size-4" /> Ajouter un fondateur
        </Button>
      </div>

      <FormError error={mutation.error} />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={mutation.isPending}>
          Ouvrir la collectivité
        </Button>
      </div>
    </form>
  )
}
