import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CalendarDays, Heart, MapPin, ShieldCheck, Star, Stethoscope } from 'lucide-react'
import { toast } from 'react-toastify'
import BookingModal from '../../components/BookingModal'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/useAuth'
import { getDoctor } from '../../localStorage/doctors'
import { usePageTitle } from '../../utils/pageTitle'
import { formatCurrency } from '../../utils/currency'

export default function DoctorDetails() {
  const { id } = useParams()
  const doctor = getDoctor(id)
  const { user, profile, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [bookingOpen, setBookingOpen] = useState(false)
  usePageTitle(doctor?.name || 'Doctor details')
  if (!doctor || doctor.status !== 'approved') return <div className="content-page"><EmptyState title="Doctor profile not found" message="This profile may no longer be available." /><Link className="button button-primary" to="/doctors">Browse doctors</Link></div>

  const isSaved = profile?.savedDoctors?.includes(doctor.id)
  const toggleSaved = () => {
    if (!user) {
      navigate('/user/login', { state: { from: { pathname: `/doctors/${id}` } } })
      return
    }
    if (profile?.role !== 'user') {
      toast.error('Saving providers is available from a patient account.')
      return
    }
    const savedDoctors = profile.savedDoctors || []
    try {
      updateProfile({ savedDoctors: savedDoctors.includes(doctor.id)
        ? savedDoctors.filter((savedId) => savedId !== doctor.id)
        : [...savedDoctors, doctor.id] })
      toast.success(savedDoctors.includes(doctor.id) ? 'Removed from saved doctors.' : 'Doctor saved.')
    } catch (error) {
      toast.error(error.message || 'Unable to update saved doctors.')
    }
  }

  const startBooking = () => {
    if (!user) {
      navigate('/user/login', { state: { from: { pathname: `/doctors/${id}` } } })
      return
    }
    if (profile?.role !== 'user') {
      toast.error('Appointments can only be requested from a patient account.')
      return
    }
    setBookingOpen(true)
  }

  return (
    <div className="content-page">
      <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/doctors">Doctors</Link><span>/</span><span>{doctor.name}</span></div>
      <section className="profile-hero"><img src={doctor.image} alt={doctor.name} /><div className="profile-intro"><span className="verified-tag"><ShieldCheck size={14} /> Demo directory listing</span><h1>{doctor.name}</h1><p className="doctor-specialization">{doctor.specialization}</p><div className="profile-meta"><span><Star size={15} fill="currentColor" /> {doctor.rating} ({doctor.reviews || 0} reviews)</span><span><Stethoscope size={15} /> {doctor.experience} years experience</span><span><MapPin size={15} /> {doctor.location}</span></div><p>{doctor.bio}</p></div><div className="profile-booking"><small>Consultation fee</small><strong>{formatCurrency(doctor.fee)}</strong><button className="button button-primary" onClick={startBooking}><CalendarDays size={16} /> Request appointment</button><button className="button button-outline" onClick={toggleSaved}><Heart size={15} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved doctor' : 'Save doctor'}</button><small>Appointment request is a local demo workflow.</small></div></section>
      <section className="detail-panels"><article><span className="eyebrow">About</span><h2>Professional profile</h2><p>{doctor.bio}</p><p>Specialty: <strong>{doctor.specialization}</strong></p><p>Experience: <strong>{doctor.experience} years</strong></p></article><article><span className="eyebrow">Visit</span><h2>Practice location</h2><p><MapPin size={16} /> {doctor.location}</p><p>Availability: <strong>{doctor.availability || 'By appointment'}</strong></p></article></section>
      {bookingOpen && <BookingModal doctor={doctor} onClose={() => setBookingOpen(false)} />}
    </div>
  )
}
