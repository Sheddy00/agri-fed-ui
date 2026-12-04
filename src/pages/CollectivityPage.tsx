import { ArrowLeft, BadgeCheck, CalendarDays, MapPin, Sprout } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useCollectivity } from '../api/hooks'
import { ApiError } from '../api/client'
import { InformationsForm } from '../components/forms/InformationsForm'
import { Modal } from '../components/Modal'
import { AdminButton, Badge, ErrorState, Loading, PageHeader } from '../components/ui'
import { cx } from '../lib/cx'
import { collectivityLabel } from '../lib/collectivity'
import { formatDate } from '../lib/format'
import { usePeriod } from '../lib/period'
import { ActivitiesTab } from './collectivity/ActivitiesTab'
import { FeesTab } from './collectivity/FeesTab'
import { MembersTab } from './collectivity/MembersTab'
import { StatisticsTab } from './collectivity/StatisticsTab'
import { TreasuryTab } from './collectivity/TreasuryTab'
import { NotFoundPage } from './NotFoundPage'

const TABS = [
  { key: 'membres', label: 'Membres' },
  { key: 'statistiques', label: 'Statistiques' },
  { key: 'tresorerie', label: 'Trésorerie' },
  { key: 'cotisations', label: 'Cotisations' },
  { key: 'activites', label: 'Activités' },
] as const

type TabKey = (typeof TABS)[number]['key']

export function CollectivityPage() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find((t) => t.key === params.get('onglet'))?.key ?? 'membres') as TabKey
  const [period, setPeriod] = usePeriod()
  const [naming, setNaming] = useState(false)
  const collectivity = useCollectivity(id)

  if (collectivity.isPending) return <Loading />
  if (collectivity.isError) {
    if (collectivity.error instanceof ApiError && collectivity.error.status === 404) return <NotFoundPage />
    return <ErrorState error={collectivity.error} onRetry={() => void collectivity.refetch()} />
  }
  const c = collectivity.data
  const complete = c.number !== null && c.name !== null

  return (
    <>
      <Link to="/collectivites" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary">
        <ArrowLeft className="size-4" /> Collectivités
      </Link>
      <PageHeader
        title={collectivityLabel(c)}
        subtitle={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 text-accent" /> {c.city}
            </span>
            <span className="flex items-center gap-1.5">
              <Sprout className="size-4 text-success" /> {c.specialty}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4 text-violet" /> Ouverte le {formatDate(c.creationDate)}
            </span>
          </span>
        }
        action={
          complete ? (
            <Badge tone="violet">
              <BadgeCheck className="size-3.5" /> Numéro et nom attribués
            </Badge>
          ) : (
            <AdminButton onClick={() => setNaming(true)}>Attribuer numéro et nom</AdminButton>
          )
        }
      />

      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setParams({ onglet: t.key }, { replace: true })}
            className={cx(
              '-mb-px border-b-2 px-4 py-2.5 text-sm whitespace-nowrap transition',
              tab === t.key ? 'border-primary text-fg' : 'border-transparent text-muted hover:text-fg',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'membres' && <MembersTab collectivity={c} />}
      {tab === 'statistiques' && <StatisticsTab collectivityId={c.id} period={period} onPeriod={setPeriod} />}
      {tab === 'tresorerie' && <TreasuryTab collectivity={c} period={period} onPeriod={setPeriod} />}
      {tab === 'cotisations' && <FeesTab collectivityId={c.id} />}
      {tab === 'activites' && <ActivitiesTab collectivity={c} />}

      <Modal open={naming} title="Attribuer un numéro et un nom" onClose={() => setNaming(false)}>
        <InformationsForm collectivity={c} onDone={() => setNaming(false)} />
      </Modal>
    </>
  )
}
