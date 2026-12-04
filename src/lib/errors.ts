import { ApiError } from '../api/client'

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Session expirée ou identifiants incorrects. Reconnectez-vous.'
    if (error.status === 403) return "Action réservée à l'administrateur."
    return error.message
  }
  return 'Une erreur inattendue est survenue.'
}
