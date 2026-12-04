import { useState, type FormEvent } from 'react'
import { api } from '../../api/client'
import { useWrite } from '../../api/hooks'
import type { FeeFrequency, FeeStatus } from '../../api/types'
import { today } from '../../lib/format'
import { FEE_STATUSES, FREQUENCIES } from '../../lib/labels'
import { useToast } from '../Toast'
import { Button, FormError, Label } from '../ui'

export function FeeForm({ collectivityId, onDone }: { collectivityId: string; onDone: () => void }) {
  const notify = useToast()
  const [label, setLabel] = useState('')
  const [frequency, setFrequency] = useState<FeeFrequency>('MONTHLY')
  const [eligibleSince, setEligibleSince] = useState(today())
  const [amount, setAmount] = useState('')
  const [status, setStatus] = useState<FeeStatus>('ACTIVE')
  const mutation = useWrite((body: Parameters<typeof api.createFee>[1]) => api.createFee(collectivityId, body))

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate(
      { label: label.trim(), frequency, eligibleSince, amount: Number(amount), status },
      {
        onSuccess: () => {
          notify('success', 'Cotisation enregistrée.')
          onDone()
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Label label="Libellé">
        <input className="field" value={label} onChange={(e) => setLabel(e.target.value)} required placeholder="Cotisation mensuelle" />
      </Label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Label label="Fréquence">
          <select className="field" value={frequency} onChange={(e) => setFrequency(e.target.value as FeeFrequency)}>
            {Object.entries(FREQUENCIES).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </Label>
        <Label label="Exigible à partir du">
          <input className="field" type="date" value={eligibleSince} onChange={(e) => setEligibleSince(e.target.value)} required />
        </Label>
        <Label label="Montant (Ar)">
          <input className="field" type="number" min={0} step={1} value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </Label>
        <Label label="Statut">
          <select className="field" value={status} onChange={(e) => setStatus(e.target.value as FeeStatus)}>
            {Object.entries(FEE_STATUSES).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </Label>
      </div>
      <FormError error={mutation.error} />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={mutation.isPending}>
          Enregistrer
        </Button>
      </div>
    </form>
  )
}
