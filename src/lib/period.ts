import { useCallback, useState } from 'react'
import { today } from './format'

const KEY = 'agri-fed.period'

export interface Period {
  from: string
  to: string
}

/** Par défaut : du 1er janvier de l'année en cours à aujourd'hui. */
function defaultPeriod(): Period {
  const end = today()
  return { from: `${end.slice(0, 4)}-01-01`, to: end }
}

function load(): Period {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Period
  } catch {
    // Stockage indisponible : période par défaut.
  }
  return defaultPeriod()
}

/** Période d'analyse partagée entre les pages pendant la visite. */
export function usePeriod() {
  const [period, setPeriod] = useState<Period>(load)
  const update = useCallback((from: string, to: string) => {
    const next = { from, to }
    setPeriod(next)
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Ignoré.
    }
  }, [])
  return [period, update] as const
}
