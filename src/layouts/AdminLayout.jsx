import { Activity, BarChart3, ClipboardList, FileText, LayoutDashboard, Settings, Shield, ShoppingBag, Stethoscope, Store, Users, Hospital, Pill, Star, Tags, UserCog, HeartPulse } from 'lucide-react'
import DashboardLayout from './DashboardLayout'

const navigation = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/users', label: 'User management', icon: Users },
  { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/admin/hospitals', label: 'Hospitals', icon: Hospital },
  { to: '/admin/pharmacies', label: 'Pharmacies', icon: Store },
  { to: '/admin/roles', label: 'Roles & admins', icon: Shield },
  { to: '/admin/admins', label: 'Admin management', icon: UserCog },
  { to: '/admin/specializations', label: 'Specializations', icon: Tags },
  { to: '/admin/symptoms', label: 'Symptom mappings', icon: HeartPulse },
  { to: '/admin/appointments', label: 'Appointments', icon: ClipboardList },
  { to: '/admin/medicines', label: 'Medicines', icon: Pill },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/homepage', label: 'Homepage content', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/activity', label: 'Activity logs', icon: Activity },
  { to: '/admin/settings', label: 'Settings & backup', icon: Settings },
]

export default function AdminLayout() {
  return <DashboardLayout role="admin" title="Super Admin Dashboard" navigation={navigation} />
}
