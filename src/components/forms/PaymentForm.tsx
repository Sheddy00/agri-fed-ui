import { useState, type FormEvent } from 'react'
import { api } from '../../api/client'
import { useAccounts, useWrite } from '../../api/hooks'
import { today } from '../../lib/format'
import { ACCOUNT_TYPES } from '../../lib/labels'
import { useToast } from '../Toast'
import { Button, FormError, Label } from '../ui'

export function PaymentForm({ memberId, collectivityId, onDone }: { memberId: string; collectivityId: string; onDone: () => void }) {
  const notify = useToast()
  const accounts = useAccounts(collectivityId, today())
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState('')
  const [paymentDate, setPaymentDate] = useState(today())
  const mutation = useWrite((body: Parameters<typeof api.createPayment>[1]) => api.createPayment(memberId, body))

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate(
      { amount: Number(amount), accountId, paymentDate },
      {
        onSuccess: () => {
          notify('success', 'Paiement enregistré.')
          setAmount('')
          onDone()
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-line bg-surface-2/60 p-4">
      <p className="text-sm font-medium">Enregistrer un paiement</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Label label="Montant (Ar)">
          <input className="field" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </Label>
        <Label label="Compte crédité">
          <select className="field" value={accountId} onChange={(e) => setAccountId(e.target.value)} required>
            <option value="">— Choisir —</option>
            {(accounts.data ?? []).map((a) => (
              <option key={a.id} value={a.id}>
                {ACCOUNT_TYPES[a.type]} · {a.bankName ?? a.provider ?? a.id}
              </option>
            ))}
          </select>
        </Label>
        <Label label="Date">
          <input className="field" type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} required />
        </Label>
      </div>
      <FormError error={mutation.error} />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={mutation.isPending}>
          Enregistrer le paiement
        </Button>
      </div>
    </form>
  )
}
