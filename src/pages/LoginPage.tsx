import { ArrowLeft, LogIn } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { Logo } from '../components/Logo'
import { Button, FormError, Label } from '../components/ui'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await login(username.trim(), password)
      navigate('/', { replace: true })
    } catch (e) {
      setError(e)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <form onSubmit={submit} className="neon-border space-y-4 rounded-2xl p-6">
          <div>
            <h1 className="text-lg font-semibold">Connexion administrateur</h1>
            <p className="mt-1 text-sm text-muted">
              La consultation est libre. Un compte administrateur est nécessaire pour créer ou modifier des données.
            </p>
          </div>
          <Label label="Identifiant">
            <input className="field" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required autoFocus />
          </Label>
          <Label label="Mot de passe">
            <input
              className="field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </Label>
          <FormError error={error} />
          <Button type="submit" variant="primary" loading={pending} className="w-full">
            <LogIn className="size-4" /> Se connecter
          </Button>
        </form>
        <Link to="/" className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted hover:text-primary">
          <ArrowLeft className="size-4" /> Continuer en visiteur
        </Link>
      </div>
    </div>
  )
}
