import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { getUsers } from '../localStorage/users'
import { getDoctors } from '../localStorage/doctors'
import { getPharmacies } from '../localStorage/pharmacies'
import { getAppointments } from '../localStorage/appointments'
import { getOrders } from '../localStorage/orders'

const COLORS = ['#df3b48', '#6384c5', '#55a37d', '#d5a042']
const MOCK = [
  { month: 'Jul', users: 28, doctors: 8, pharmacies: 4, appointments: 34, orders: 21 },
  { month: 'Aug', users: 34, doctors: 10, pharmacies: 6, appointments: 42, orders: 29 },
  { month: 'Sep', users: 41, doctors: 12, pharmacies: 7, appointments: 53, orders: 37 },
  { month: 'Oct', users: 48, doctors: 14, pharmacies: 8, appointments: 61, orders: 43 },
  { month: 'Nov', users: 57, doctors: 17, pharmacies: 11, appointments: 70, orders: 51 },
  { month: 'Dec', users: 64, doctors: 19, pharmacies: 12, appointments: 82, orders: 58 },
]

function monthLabels() {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setMonth(date.getMonth() - (5 - index))
    return date.toLocaleString('en', { month: 'short' })
  })
}

function monthCounts(records, labels) {
  return labels.map((month) => records.filter((record) => {
    if (!record.createdAt) return false
    return new Date(record.createdAt).toLocaleString('en', { month: 'short' }) === month
  }).length)
}

function ChartCard({ title, children }) {
  return <section className="dashboard-panel chart-card"><h2>{title}</h2><div className="chart-area">{children}</div></section>
}

function getChartData() {
  const users = getUsers()
  const doctors = getDoctors()
  const pharmacies = getPharmacies()
  const appointments = getAppointments()
  const orders = getOrders()
  const labels = monthLabels()
  const hasLocalData = users.length || appointments.length || orders.length
  if (!hasLocalData) return { monthly: MOCK, roles: [{ name: 'Patients', value: 42 }, { name: 'Doctors', value: 12 }, { name: 'Pharmacies', value: 8 }] }
  const counts = (records) => monthCounts(records, labels)
  const registrations = counts(users)
  const providerDoctorCounts = counts(users.filter((user) => user.role === 'doctor'))
  const providerPharmacyCounts = counts(users.filter((user) => user.role === 'pharmacy'))
  const appointmentCounts = counts(appointments)
  const orderCounts = counts(orders)
  const monthly = labels.map((month, index) => ({
    month,
    users: users.length ? registrations[index] : 0,
    doctors: providerDoctorCounts[index],
    pharmacies: providerPharmacyCounts[index],
    appointments: appointments.length ? appointmentCounts[index] : 0,
    orders: orders.length ? orderCounts[index] : 0,
  }))
  const roles = [
    { name: 'Patients', value: users.filter((user) => user.role === 'user').length },
    { name: 'Doctors', value: users.filter((user) => user.role === 'doctor').length || doctors.length },
    { name: 'Pharmacies', value: users.filter((user) => user.role === 'pharmacy').length || pharmacies.length },
  ].filter((item) => item.value > 0)
  return { monthly, roles: roles.length ? roles : [{ name: 'No profiles', value: 1 }] }
}

export default function RectRecharts() {
  const data = getChartData()
  return <div className="chart-grid">
    <ChartCard title="Registrations by month"><ResponsiveContainer><BarChart data={data.monthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="users" name="Accounts" fill={COLORS[0]} radius={[4, 4, 0, 0]} /><Bar dataKey="doctors" name="Doctors" fill={COLORS[1]} radius={[4, 4, 0, 0]} /><Bar dataKey="pharmacies" name="Pharmacies" fill={COLORS[2]} radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
    <ChartCard title="Monthly appointments and orders"><ResponsiveContainer><LineChart data={data.monthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Line type="monotone" dataKey="appointments" stroke={COLORS[0]} strokeWidth={2} /><Line type="monotone" dataKey="orders" stroke={COLORS[1]} strokeWidth={2} /></LineChart></ResponsiveContainer></ChartCard>
    <ChartCard title="Platform accounts by role"><ResponsiveContainer><PieChart><Pie data={data.roles} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={78} label>{data.roles.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></ChartCard>
    <ChartCard title="Monthly platform activity"><ResponsiveContainer><AreaChart data={data.monthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Area type="monotone" dataKey="appointments" stackId="1" stroke={COLORS[0]} fill="#f3a5ab" /><Area type="monotone" dataKey="orders" stackId="1" stroke={COLORS[2]} fill="#8bc7a9" /></AreaChart></ResponsiveContainer></ChartCard>
  </div>
}
