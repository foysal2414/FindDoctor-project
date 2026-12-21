import { CalendarDays, LayoutDashboard, Settings, ShoppingBag, Star, UserRound, Heart, Store } from 'lucide-react'
import DashboardLayout from './DashboardLayout'

const navigation = [
  { to: '/user', label: 'Overview', icon: LayoutDashboard },
  { to: '/user/profile', label: 'My profile', icon: UserRound },
  { to: '/user/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/user/orders', label: 'Medicine orders', icon: ShoppingBag },
  { to: '/user/saved-doctors', label: 'Saved doctors', icon: Heart },
  { to: '/user/saved-pharmacies', label: 'Saved pharmacies', icon: Store },
  { to: '/user/reviews', label: 'My reviews', icon: Star },
  { to: '/user/settings', label: 'Settings', icon: Settings },
]

export default function UserLayout() {
  return <DashboardLayout role="user" title="Patient Dashboard" navigation={navigation} />
}
