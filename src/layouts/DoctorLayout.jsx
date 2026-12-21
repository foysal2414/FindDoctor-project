import { CalendarDays, Clock3, LayoutDashboard, MapPin, MessageSquare, Settings, Stethoscope, UserRound } from 'lucide-react'
import DashboardLayout from './DashboardLayout'

const navigation = [
  { to: '/doctor', label: 'Overview', icon: LayoutDashboard },
  { to: '/doctor/profile', label: 'My profile', icon: UserRound },
  { to: '/doctor/specialization', label: 'Specialization', icon: Stethoscope },
  { to: '/doctor/locations', label: 'Chambers & locations', icon: MapPin },
  { to: '/doctor/schedule', label: 'Manage schedule', icon: Clock3 },
  { to: '/doctor/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/doctor/reviews', label: 'Patient reviews', icon: MessageSquare },
  { to: '/doctor/settings', label: 'Settings', icon: Settings },
]

export default function DoctorLayout() {
  return <DashboardLayout role="doctor" title="Doctor Dashboard" navigation={navigation} />
}
