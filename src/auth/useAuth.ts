import { useContext } from 'react'
import { AuthContext } from './context'

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}

/** Seul un administrateur peut écrire ; les visiteurs consultent en lecture seule. */
export function useIsAdmin() {
  return useAuth().user?.role === 'ADMIN'
}
