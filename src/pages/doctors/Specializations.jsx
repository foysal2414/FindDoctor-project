import { Link } from 'react-router-dom'
import { ArrowRight, Stethoscope } from 'lucide-react'
import DoctorCard from '../../components/DoctorCard'
import PageHeading from '../../components/PageHeading'
import specializations from '../../data/specializations.json'
import { getDoctors } from '../../localStorage/doctors'
import { readCollection } from '../../localStorage/storage'
import { getDoctorHospitals } from '../../utils/doctorHospitals'
import { usePageTitle } from '../../utils/pageTitle'

export default function Specializations() {
  usePageTitle('Specializations')
  const categories = readCollection('specializations', specializations)
  const doctors = getDoctors().filter((doctor) => doctor.status === 'approved')

  return (
    <div className="content-page">
      <PageHeading eyebrow="Browse by care type" title="Medical specializations" description="Explore providers by their listed area of practice." />
      <div className="specialization-grid page-specialization-grid">
        {categories.map((item, index) => (
          <Link className="specialization-tile" to={`/doctors?specialization=${encodeURIComponent(item.name)}`} key={item.id || item.name}>
            <span className={`specialization-symbol tint-${index % 4}`}><Stethoscope size={21} /></span>
            <strong>{item.name}</strong>
            <small>{item.description}</small>
            <ArrowRight size={16} className="tile-arrow" />
          </Link>
        ))}
      </div>
      {categories.map((item) => {
        const categoryDoctors = doctors.filter((doctor) =>
          doctor.specialization?.toLowerCase() === item.name.toLowerCase()
          && getDoctorHospitals(doctor).length > 0)

        return (
          <section className="home-section specialization-doctors-section" key={item.id || item.name}>
            <PageHeading
              eyebrow={`${categoryDoctors.length} providers`}
              title={`${item.name} doctors`}
              action={<Link className="text-link" to={`/doctors?specialization=${encodeURIComponent(item.name)}`}>View all <ArrowRight size={15} /></Link>}
            />
            {categoryDoctors.length > 0
              ? <div className="doctor-grid">{categoryDoctors.map((doctor) => <DoctorCard doctor={doctor} key={doctor.id} />)}</div>
              : <p className="demo-disclaimer">No approved providers are listed for this specialization yet.</p>}
          </section>
        )
      })}
      <p className="demo-disclaimer">Directory categories are informational and do not provide medical advice.</p>
    </div>
  )
}
