import { useState, type FormEvent } from 'react'
import { api } from '../../api/client'
import { useAccounts, useCollectivities, useFees, useWrite } from '../../api/hooks'
import type { Gender } from '../../api/types'
import { formatMoney, today } from '../../lib/format'
import { ACCOUNT_TYPES, GENDERS } from '../../lib/labels'
import { federationMembers, memberOption } from '../../lib/members'
import { useToast } from '../Toast'
import { Button, FormError, Label } from '../ui'

const ADMISSION_FEE = 50_000

/** B-2 : admission d'un nouveau membre (junior), avec parrainage et paiement initial. */
export function AdmissionForm({ collectivityId, onDone }: { collectivityId: string; onDone: () => void }) {
  const notify = useToast()
  const collectivities = useCollectivities()
  const fees = useFees(collectivityId)
  const accounts = useAccounts(collectivityId, today())
  const sponsorsList = federationMembers(collectivities.data ?? []).filter((m) => m.confirmed)
  const annual = (fees.data ?? [])
    .filter((f) => f.status === 'ACTIVE' && f.frequency === 'ANNUALLY')
    .reduce((sum, f) => sum + Number(f.amount), 0)
  const required = ADMISSION_FEE + annual

  const [form, setForm] = useState({
    lastName: '',
    firstName: '',
    birthDate: '',
    gender: 'F' as Gender,
    email: '',
    phone: '',
    address: '',
    job: '',
    joinDate: today(),
  })
  const [sponsors, setSponsors] = useState([
    { memberId: '', relationship: '' },
    { memberId: '', relationship: '' },
  ])
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const mutation = useWrite(api.admitMember)

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value })
  const setSponsor = (index: number, patch: Partial<(typeof sponsors)[number]>) =>
    setSponsors(sponsors.map((s, i) => (i === index ? { ...s, ...patch } : s)))

  function submit(event: FormEvent) {
    event.preventDefault()
    mutation.mutate(
      {
        ...form,
        collectivityId,
        sponsors: sponsors.filter((s) => s.memberId),
        payments: [{ amount: Number(amount || required), accountId, paymentDate: form.joinDate }],
      },
      {
        onSuccess: () => {
          notify('success', 'Membre admis.')
          onDone()
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <Label label="Nom">
          <input className="field" value={form.lastName} onChange={set('lastName')} required />
        </Label>
        <Label label="Prénom">
          <input className="field" value={form.firstName} onChange={set('firstName')} required />
        </Label>
        <Label label="Date de naissance">
          <input className="field" type="date" value={form.birthDate} onChange={set('birthDate')} required />
        </Label>
        <Label label="Genre">
          <select className="field" value={form.gender} onChange={set('gender')}>
            {Object.entries(GENDERS).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </Label>
        <Label label="E-mail">
          <input className="field" type="email" value={form.email} onChange={set('email')} required />
        </Label>
        <Label label="Téléphone">
          <input className="field" value={form.phone} onChange={set('phone')} required />
        </Label>
        <Label label="Adresse">
          <input className="field" value={form.address} onChange={set('address')} required />
        </Label>
        <Label label="Métier">
          <input className="field" value={form.job} onChange={set('job')} required />
        </Label>
        <Label label="Date d'adhésion">
          <input className="field" type="date" value={form.joinDate} onChange={set('joinDate')} required />
        </Label>
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-medium">Parrains</legend>
        <p className="mb-2 text-xs text-muted">
          Au moins deux membres confirmés de la fédération, dont au moins autant issus de cette collectivité que d'ailleurs.
        </p>
        <div className="space-y-2">
          {sponsors.map((s, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_12rem]">
              <select className="field" value={s.memberId} onChange={(e) => setSponsor(index, { memberId: e.target.value })} required={index < 2}>
                <option value="">— Choisir un parrain —</option>
                {sponsorsList.map((m) => (
                  <option key={m.id} value={m.id}>
                    {memberOption(m)} · {m.collectivities.join(', ')}
                  </option>
                ))}
              </select>
              <input
                className="field"
                placeholder="Relation (voisin, famille…)"
                value={s.relationship}
                onChange={(e) => setSponsor(index, { relationship: e.target.value })}
                required={Boolean(s.memberId)}
              />
            </div>
          ))}
        </div>
        <Button className="mt-2" variant="ghost" onClick={() => setSponsors([...sponsors, { memberId: '', relationship: '' }])}>
          + Ajouter un parrain
        </Button>
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-medium">Paiement à l'admission</legend>
        <p className="mb-2 text-xs text-muted">
          Frais d'adhésion ({formatMoney(ADMISSION_FEE)}) + cotisations annuelles actives ({formatMoney(annual)}) ={' '}
          <span className="text-fg">{formatMoney(required)}</span> au minimum.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Label label="Montant versé (Ar)">
            <input
              className="field"
              type="number"
              min={1}
              placeholder={String(required)}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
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
        </div>
      </fieldset>

      <FormError error={mutation.error} />
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={mutation.isPending}>
          Admettre le membre
        </Button>
      </div>
    </form>
  )
}
