import { getSession, SESSION_EXPIRED_EVENT, setSession } from '../auth/session'
import type {
  Activity,
  Attendance,
  AttendanceStatus,
  Collectivity,
  CollectivityStatistics,
  CreateActivity,
  CreateAttendance,
  CreateCollectivity,
  CreateFee,
  CreateMember,
  CreatePayment,
  FederationStatistics,
  FinancialAccount,
  LoginResponse,
  Member,
  MembershipFee,
  Payment,
  Transaction,
  User,
} from './types'

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').replace(/\/$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {}
  const session = getSession()
  if (session) headers.Authorization = `Bearer ${session.token}`
  if (init.body) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(API_URL + path, { ...init, headers })
  } catch {
    throw new ApiError(0, "Impossible de joindre l'API. Vérifiez votre connexion puis réessayez.")
  }

  const text = await response.text()
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }

  if (response.status === 401 && session) {
    // Jeton expiré ou révoqué : la session se termine, la consultation reste possible.
    setSession(null)
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
  }

  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
        ? data.message
        : `Erreur ${response.status}`
    throw new ApiError(response.status, message)
  }
  return data as T
}

function queryString(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value)
  }
  const result = search.toString()
  return result ? `?${result}` : ''
}

const segment = encodeURIComponent
const post = <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) })

export const api = {
  login: (username: string, password: string) => post<LoginResponse>('/auth/login', { username, password }),
  me: () => request<User>('/auth/me'),

  collectivities: () => request<Collectivity[]>('/collectivities'),
  collectivity: (id: string) => request<Collectivity>(`/collectivities/${segment(id)}`),
  federationStatistics: (from: string, to: string) =>
    request<FederationStatistics[]>(`/collectivities/statistics${queryString({ from, to })}`),
  collectivityStatistics: (id: string, from: string, to: string) =>
    request<CollectivityStatistics>(`/collectivities/${segment(id)}/statistics${queryString({ from, to })}`),
  fees: (id: string) => request<MembershipFee[]>(`/collectivities/${segment(id)}/membershipFees`),
  accounts: (id: string, at?: string) =>
    request<FinancialAccount[]>(`/collectivities/${segment(id)}/financialAccounts${queryString({ at })}`),
  transactions: (id: string, from?: string, to?: string) =>
    request<Transaction[]>(`/collectivities/${segment(id)}/transactions${queryString({ from, to })}`),
  activities: (id: string) => request<Activity[]>(`/collectivities/${segment(id)}/activities`),
  attendance: (id: string, activityId: string, status?: AttendanceStatus) =>
    request<Attendance[]>(
      `/collectivities/${segment(id)}/activities/${segment(activityId)}/attendance${queryString({ status })}`,
    ),
  payments: (memberId: string) => request<Payment[]>(`/members/${segment(memberId)}/payments`),

  createCollectivity: (body: CreateCollectivity) => post<Collectivity[]>('/collectivities', [body]),
  assignInformations: (id: string, number: number, name: string) =>
    request<Collectivity>(`/collectivities/${segment(id)}/informations`, {
      method: 'PUT',
      body: JSON.stringify({ number, name }),
    }),
  createFee: (id: string, body: CreateFee) => post<MembershipFee[]>(`/collectivities/${segment(id)}/membershipFees`, [body]),
  admitMember: (body: CreateMember) => post<Member[]>('/members', [body]),
  createPayment: (memberId: string, body: CreatePayment) =>
    post<Payment[]>(`/members/${segment(memberId)}/payments`, [body]),
  createActivity: (id: string, body: CreateActivity) =>
    post<Activity[]>(`/collectivities/${segment(id)}/activities`, [body]),
  recordAttendance: (id: string, activityId: string, body: CreateAttendance[]) =>
    post<Attendance[]>(`/collectivities/${segment(id)}/activities/${segment(activityId)}/attendance`, body),
}
