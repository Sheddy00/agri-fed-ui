import { useState, type FormEvent } from 'react'
import { api } from '../../api/client'
import { useWrite } from '../../api/hooks'
import type { Collectivity } from '../../api/types'
import { useToast } from '../Toast'
import { Button, FormError, Label } from '../ui'

/** J : la fédération attribue un numéro et un nom uniques, définitifs une fois enregistrés. */
export function InformationsForm({ collectivity, onDone }: { collectivity: Collectivity; onDone: () => void }) {
  const notify = useToast()
  const [number, setNumber] = useState(collectivity.number?.toString() ?? '')
  const [name, setName] = useState(collectivity.name ?? '')
  const mutation = useWrite((args: { number: number; name: string }) =>
    api.assignInformations(collectivity.id, args.number, args.name),
  )

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate(
      { number: Number(number), name: name.trim() },
      {
        onSuccess: () => {
          notify('success', 'Numéro et nom attribués.')
          onDone()
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted">
        Le numéro et le nom sont uniques dans la fédération et ne peuvent plus être modifiés une fois attribués.
      </p>
      <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <Label label="Numéro">
          <input
            className="field"
            type="number"
            min={1}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            disabled={collectivity.number !== null}
            required
          />
        </Label>
        <Label label="Nom">
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} disabled={collectivity.name !== null} required />
        </Label>
      </div>
      <FormError error={mutation.error} />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={mutation.isPending}>
          Attribuer
        </Button>
      </div>
    </form>
  )
}
