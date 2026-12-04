import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts'

// Palette validée (contraste, daltonisme) sur la surface sombre #0d0a1a.
const OK = '#2f9bff'
const LATE = '#ff4fb0'
const SURFACE = '#0d0a1a'
const AXIS = '#9a93b8'
const GRID = '#2a2147'

export interface UpToDateRow {
  label: string
  upToDate: number
  late: number
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="size-2.5 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  )
}

function UpToDateTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload as UpToDateRow
  const total = row.upToDate + row.late
  const pct = total ? Math.round((row.upToDate / total) * 1000) / 10 : 0
  return (
    <div className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs shadow-lg shadow-black/50">
      <p className="mb-1 font-medium text-fg">{row.label}</p>
      <p className="flex items-center gap-1.5 text-muted">
        <span className="size-2 rounded-sm" style={{ background: OK }} /> À jour : <span className="text-fg">{row.upToDate}</span> ({pct.toLocaleString('fr-FR')} %)
      </p>
      <p className="flex items-center gap-1.5 text-muted">
        <span className="size-2 rounded-sm" style={{ background: LATE }} /> En retard : <span className="text-fg">{row.late}</span>
      </p>
    </div>
  )
}

/** Membres actifs par collectivité, découpés en « à jour » / « en retard » de cotisation. */
export function UpToDateChart({ rows }: { rows: UpToDateRow[] }) {
  return (
    <div>
      <div className="mb-3 flex gap-4 text-xs text-muted">
        <LegendItem color={OK} label="À jour de cotisation" />
        <LegendItem color={LATE} label="En retard" />
      </div>
      <div style={{ height: Math.max(140, rows.length * 56 + 40) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={14}>
            <CartesianGrid horizontal={false} stroke={GRID} strokeDasharray="3 3" />
            <XAxis type="number" allowDecimals={false} tick={{ fill: AXIS, fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="label" width={110} tick={{ fill: AXIS, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip content={UpToDateTooltip} cursor={{ fill: 'rgba(199,125,255,0.06)' }} />
            <Bar dataKey="upToDate" stackId="m" fill={OK} stroke={SURFACE} strokeWidth={2} radius={[4, 0, 0, 4]} />
            <Bar dataKey="late" stackId="m" fill={LATE} stroke={SURFACE} strokeWidth={2} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
