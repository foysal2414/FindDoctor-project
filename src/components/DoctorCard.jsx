import { Link } from 'react-router-dom'
import { Building2, MapPin, Star } from 'lucide-react'
import { formatCurrency } from '../utils/currency'
import { getDoctorHospitals } from '../utils/doctorHospitals'

export default function DoctorCard({ doctor }) {
  const hospitals = getDoctorHospitals(doctor)

  return (
    <article className="doctor-card">
      <Link to={`/doctors/${doctor.id}`} className="doctor-card-photo">
        <img src={doctor.image} alt={doctor.name} loading="lazy" />
        <span className="availability-chip">{doctor.availability || 'By appointment'}</span>
      </Link>
      <div className="doctor-card-content">
        <div className="doctor-card-rating"><Star size={14} fill="currentColor" /> {doctor.rating} <span>({doctor.reviews || 0} reviews)</span></div>
        <Link to={`/doctors/${doctor.id}`}><h3>{doctor.name}</h3></Link>
        <span className="doctor-specialization">{doctor.specialization}</span>
        <div className="doctor-hospitals"><Building2 size={14} /><span>{hospitals.length
          ? hospitals.map((hospital, index) => (
            <span key={hospital.id}>{index > 0 && ', '}<Link to={`/hospitals/${hospital.id}`}>{hospital.name}</Link></span>
          ))
          : 'Hospital affiliation not listed'}</span></div>
        <div className="doctor-meta"><span><MapPin size={14} />{doctor.location}</span><span>{doctor.experience} yrs exp.</span></div>
        <div className="doctor-card-bottom"><strong>{formatCurrency(doctor.fee)} <small>consultation</small></strong><Link to={`/doctors/${doctor.id}`}>View profile <span aria-hidden="true">→</span></Link></div>
      </div>
    </article>
  )
}
