import type { Collectivity, FederationStatistics } from '../api/types'

type Named = Pick<Collectivity, 'id' | 'number' | 'name'> | Pick<FederationStatistics, 'collectivityId' | 'number' | 'name'>

/** « N°1 · Mpanorina », ou l'identifiant tant que la fédération n'a pas attribué de nom. */
export function collectivityLabel(c: Named): string {
  const id = 'id' in c ? c.id : c.collectivityId
  if (c.name) return c.number ? `N°${c.number} · ${c.name}` : c.name
  return `${id} (sans nom)`
}

export const shortLabel = (c: Named) => c.name ?? ('id' in c ? c.id : c.collectivityId)
