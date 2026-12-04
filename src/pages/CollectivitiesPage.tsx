import { CalendarDays, MapPin, Plus, Sprout, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useCollectivities } from '../api/hooks'
import { CreateCollectivityForm } from '../components/forms/CreateCollectivityForm'
import { Modal } from '../components/Modal'
import { AdminButton, Badge, Empty, ErrorState, Loading, PageHeader } from '../components/ui'
import { collectivityLabel } from '../lib/collectivity'
import { formatDate, fullName } from '../lib/format'

export function CollectivitiesPage() {
  const collectivities = useCollectivities()
  const [creating, setCreating] = useState(false)

  return (
    <>
      <PageHeader
        title="Collectivités"
        subtitle="Les collectivités agricoles membres de la fédération"
        action={
          <AdminButton onClick={() => setCreating(true)}>
            <Plus className="size-4" /> Ouvrir une collectivité
          </AdminButton>
        }
      />

      {collectivities.isPending ? (
        <Loading />
      ) : collectivities.isError ? (
        <ErrorState error={collectivities.error} onRetry={() => void collectivities.refetch()} />
      ) : collectivities.data.length === 0 ? (
        <Empty>Aucune collectivité pour le moment.</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collectivities.data.map((c) => {
            const active = c.members.filter((m) => m.status === 'ACTIVE')
            const president = c.members.find((m) => m.position === 'PRESIDENT')
            return (
              <Link
                key={c.id}
                to={`/collectivites/${c.id}`}
                className="border-brand-hover group rounded-2xl border bg-surface/80 p-5 backdrop-blur"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold text-fg group-hover:text-primary">{collectivityLabel(c)}</h2>
                  {!c.name && <Badge tone="pink">À nommer</Badge>}
                </div>
                <dl className="mt-4 space-y-2 text-sm text-muted">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-accent" />
                    {c.city}
                  </div>
                  <div className="flex items-center gap-2">
                    <Sprout className="size-4 text-success" />
                    {c.specialty}
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarDays className="size-4 text-violet" />
                    Ouverte le {formatDate(c.creationDate)}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="size-4 text-pink" />
                    {active.length} membre(s) actif(s)
                  </div>
                </dl>
                {president && (
                  <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
                    Président : <span className="text-fg">{fullName(president)}</span>
                  </p>
                )}
              </Link>
            )
          })}
        </div>
      )}

      <Modal open={creating} title="Ouvrir une collectivité" onClose={() => setCreating(false)}>
        {collectivities.data && <CreateCollectivityForm collectivities={collectivities.data} onDone={() => setCreating(false)} />}
      </Modal>
    </>
  )
}
