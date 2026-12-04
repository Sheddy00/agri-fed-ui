export function PeriodPicker({
  from,
  to,
  onChange,
}: {
  from: string
  to: string
  onChange: (from: string, to: string) => void
}) {
  const invalid = from > to
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <label className="flex items-center gap-2 text-muted">
        Du
        <input type="date" className="field w-auto" value={from} max={to} onChange={(e) => e.target.value && onChange(e.target.value, to)} />
      </label>
      <label className="flex items-center gap-2 text-muted">
        au
        <input type="date" className="field w-auto" value={to} min={from} onChange={(e) => e.target.value && onChange(from, e.target.value)} />
      </label>
      {invalid && <span className="text-danger">La date de début doit précéder la date de fin.</span>}
    </div>
  )
}
