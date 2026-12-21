import { Link, useParams } from 'react-router-dom'
import { MapPin, Star } from 'lucide-react'
import DoctorCard from '../../components/DoctorCard'
import EmptyState from '../../components/EmptyState'
import { getDoctors } from '../../localStorage/doctors'
import { getHospital, getHospitals } from '../../localStorage/hospitals'
import { getDoctorHospitals, getHospitalDepartments } from '../../utils/doctorHospitals'
import { usePageTitle } from '../../utils/pageTitle'

export default function HospitalDetails() {
  const { id } = useParams()
  const hospitals = getHospitals()
  const hospital = getHospital(id)
  const doctors = getDoctors().filter((doctor) => doctor.status === 'approved' && doctor.availability)
  usePageTitle(hospital?.name || 'Hospital details')
  if (!hospital || hospital.status !== 'approved') return <div className="content-page"><EmptyState title="Hospital not found" message="This listing may no longer be available." /><Link className="button button-primary" to="/hospitals">Browse hospitals</Link></div>
  const departmentDoctors = getHospitalDepartments(hospital, doctors, hospitals).map((department) => ({
    department,
    doctors: doctors.filter((doctor) => doctor.specialization?.toLowerCase() === department.toLowerCase()
      && getDoctorHospitals(doctor, hospitals).some((item) => item.id === hospital.id)),
  }))
  return <div className="content-page"><div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/hospitals">Hospitals</Link><span>/</span><span>{hospital.name}</span></div><section className="place-detail"><img src={hospital.image} alt="" /><div><span className="eyebrow">Hospital listing</span><h1>{hospital.name}</h1><p><MapPin size={16} /> {hospital.location}</p><p><Star size={16} fill="currentColor" /> {hospital.rating} community rating</p><h2>Listed departments</h2><div className="tag-list">{departmentDoctors.map(({ department }) => <span key={department}>{department}</span>)}</div><p className="demo-disclaimer">Directory information is for demonstration only. Contact the hospital directly to verify services and availability.</p></div></section>
    <div className="subsection-heading"><h2>Available doctors</h2><Link to="/doctors">Browse all doctors →</Link></div>
    <p className="demo-disclaimer">Doctors are grouped by their listed hospital affiliation. Confirm appointment times directly.</p>
    {departmentDoctors.map(({ department, doctors: matches }) => <section key={department}><div className="subsection-heading"><h2>{department}</h2><span>{matches.length} {matches.length === 1 ? 'doctor' : 'doctors'}</span></div>{matches.length ? <div className="listing-grid">{matches.map((doctor) => <DoctorCard doctor={doctor} key={doctor.id} />)}</div> : <p className="field-note">No available doctors are listed for this department yet.</p>}</section>)}
  </div>
}
