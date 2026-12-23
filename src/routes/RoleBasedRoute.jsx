import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import LoadingSpinner from '../components/LoadingSpinner'

export default function RoleBasedRoute({ roles }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  if (!user) return <Navigate to="/login" replace />
  if (profile?.blocked) return <Navigate to="/login" replace state={{ message: 'This account is blocked.' }} />
  if (!profile?.role || !roles.includes(profile.role)) {
    const destinations = { super_admin: '/admin', user: '/user', doctor: '/doctor', pharmacy: '/pharmacy' }
    return <Navigate to={destinations[profile?.role] || '/login'} replace />
  }
  return <Outlet />
}
