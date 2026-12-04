import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { AccountPage, Layout } from './components/Layout'
import { Loading } from './components/ui'
import { CollectivitiesPage } from './pages/CollectivitiesPage'
import { DashboardPage } from './pages/DashboardPage'
import { NotFoundPage } from './pages/NotFoundPage'

const CollectivityPage = lazy(() => import('./pages/CollectivityPage').then((m) => ({ default: m.CollectivityPage })))
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })))

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="connexion" element={<LoginPage />} />
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="collectivites" element={<CollectivitiesPage />} />
            <Route path="collectivites/:id" element={<CollectivityPage />} />
            <Route path="compte" element={<AccountPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
