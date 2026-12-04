import type { Collectivity, Member } from '../api/types'

export interface FederationMember {
  id: string
  firstName: string
  lastName: string
  /** Peut parrainer : au moins une appartenance active à un poste autre que junior. */
  confirmed: boolean
  collectivities: string[]
}

/** Tous les membres de la fédération, à partir des collectivités (un membre peut en avoir plusieurs). */
export function federationMembers(collectivities: Collectivity[]): FederationMember[] {
  const byId = new Map<string, FederationMember>()
  for (const c of collectivities) {
    for (const m of c.members) {
      const entry = byId.get(m.id) ?? { id: m.id, firstName: m.firstName, lastName: m.lastName, confirmed: false, collectivities: [] }
      entry.collectivities.push(c.name ?? c.id)
      if (m.status === 'ACTIVE' && m.position !== 'JUNIOR') entry.confirmed = true
      byId.set(m.id, entry)
    }
  }
  return [...byId.values()].sort((a, b) => a.lastName.localeCompare(b.lastName) || a.id.localeCompare(b.id))
}

export const memberOption = (m: Pick<Member, 'id' | 'firstName' | 'lastName'>) => `${m.firstName} ${m.lastName} (${m.id})`
