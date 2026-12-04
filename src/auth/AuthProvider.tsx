import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '../api/client'
import type { User } from '../api/types'
import { AuthContext, type AuthValue } from './context'
import { getSession, SESSION_EXPIRED_EVENT, setSession } from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(() => getSession()?.user ?? null)

  const logout = useCallback(() => {
    setSession(null)
    setUser(null)
  }, [])

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await api.login(username, password)
      setSession({ token: response.accessToken, expiresAt: response.expiresAt, user: response.user })
      setUser(response.user)
      await queryClient.invalidateQueries()
    },
    [queryClient],
  )

  // Un 401 de l'API (jeton expiré) termine la session ; la consultation reste possible.
  useEffect(() => {
    const onExpired = () => logout()
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [logout])

  // Déconnexion exactement à l'expiration du jeton, même sans requête.
  useEffect(() => {
    const session = getSession()
    if (!user || !session) return
    const delay = Date.parse(session.expiresAt) - Date.now()
    const timer = setTimeout(logout, Math.max(0, Math.min(delay, 2 ** 31 - 1)))
    return () => clearTimeout(timer)
  }, [user, logout])

  const value = useMemo<AuthValue>(() => ({ user, login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
