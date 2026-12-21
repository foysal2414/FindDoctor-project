import { ClipboardList, LayoutDashboard, MapPin, MessageSquare, Package, Pill, Settings, Store } from 'lucide-react'
import DashboardLayout from './DashboardLayout'

const navigation = [
  { to: '/pharmacy', label: 'Overview', icon: LayoutDashboard },
  { to: '/pharmacy/profile', label: 'Pharmacy profile', icon: Store },
  { to: '/pharmacy/locations', label: 'Locations', icon: MapPin },
  { to: '/pharmacy/medicines', label: 'Medicine inventory', icon: Pill },
  { to: '/pharmacy/orders', label: 'Order management', icon: Package },
  { to: '/pharmacy/prescriptions', label: 'Prescription review', icon: ClipboardList },
  { to: '/pharmacy/reviews', label: 'Customer reviews', icon: MessageSquare },
  { to: '/pharmacy/settings', label: 'Settings', icon: Settings },
]

export default function PharmacyLayout() {
  return <DashboardLayout role="pharmacy" title="Pharmacy Dashboard" navigation={navigation} />
}
