import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AttendanceStatus } from './types'
import { api } from './client'

export const keys = {
  collectivities: ['collectivities'] as const,
  collectivity: (id: string) => ['collectivity', id] as const,
}

export const useCollectivities = () => useQuery({ queryKey: keys.collectivities, queryFn: api.collectivities })

export const useCollectivity = (id: string) =>
  useQuery({ queryKey: keys.collectivity(id), queryFn: () => api.collectivity(id) })

export const useFederationStatistics = (from: string, to: string) =>
  useQuery({
    queryKey: ['federation-statistics', from, to],
    queryFn: () => api.federationStatistics(from, to),
    enabled: Boolean(from && to && from <= to),
  })

export const useCollectivityStatistics = (id: string, from: string, to: string) =>
  useQuery({
    queryKey: ['collectivity', id, 'statistics', from, to],
    queryFn: () => api.collectivityStatistics(id, from, to),
    enabled: Boolean(from && to && from <= to),
  })

export const useFees = (id: string) =>
  useQuery({ queryKey: ['collectivity', id, 'fees'], queryFn: () => api.fees(id) })

export const useAccounts = (id: string, at: string) =>
  useQuery({ queryKey: ['collectivity', id, 'accounts', at], queryFn: () => api.accounts(id, at) })

/** Soldes de toutes les collectivités à une date (tableau de bord). */
export const useAllAccounts = (ids: string[], at: string) =>
  useQuery({
    queryKey: ['all-accounts', ids, at],
    queryFn: async () => (await Promise.all(ids.map((id) => api.accounts(id, at)))).flat(),
    enabled: ids.length > 0,
  })

export const useTransactions = (id: string, from: string, to: string) =>
  useQuery({
    queryKey: ['collectivity', id, 'transactions', from, to],
    queryFn: () => api.transactions(id, from, to),
    enabled: Boolean(from && to && from <= to),
  })

export const useActivities = (id: string) =>
  useQuery({ queryKey: ['collectivity', id, 'activities'], queryFn: () => api.activities(id) })

export const useAttendance = (id: string, activityId: string | null, status?: AttendanceStatus) =>
  useQuery({
    queryKey: ['collectivity', id, 'attendance', activityId, status ?? 'ALL'],
    queryFn: () => api.attendance(id, activityId!, status),
    enabled: Boolean(activityId),
  })

export const usePayments = (memberId: string | null) =>
  useQuery({ queryKey: ['payments', memberId], queryFn: () => api.payments(memberId!), enabled: Boolean(memberId) })

/** Mutation qui rafraîchit toutes les données après succès (les volumes sont petits). */
export function useWrite<TArgs, TResult>(fn: (args: TArgs) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => queryClient.invalidateQueries() })
}
