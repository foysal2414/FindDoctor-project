import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LocateFixed, MapPin, Search, Star } from 'lucide-react'
import EmptyState from '../../components/EmptyState'
import PageHeading from '../../components/PageHeading'
import { useLocation } from '../../context/useLocation'
import { getHospitals } from '../../localStorage/hospitals'
import { getDoctors } from '../../localStorage/doctors'
import { getDistanceKm, formatDistance } from '../../utils/distance'
import { getHospitalDepartments } from '../../utils/doctorHospitals'
import { usePageTitle } from '../../utils/pageTitle'

export default function Hospitals() {
  const [query, setQuery] = useState('')
  const [nearby, setNearby] = useState(false)
  const { location, requestCurrentLocation, error, areas, setArea } = useLocation()
  usePageTitle('Hospitals')
  const results = useMemo(() => {
    const search = query.trim().toLowerCase()
    const hospitals = getHospitals()
    const doctors = getDoctors().filter((doctor) => doctor.status === 'approved')
    return hospitals.filter((hospital) => {
      const departments = getHospitalDepartments(hospital, doctors, hospitals)
      return hospital.status === 'approved'
        && (!search || `${hospital.name} ${hospital.location} ${departments.join(' ')}`.toLowerCase().includes(search))
    })
      .sort((a, b) => nearby
        ? (getDistanceKm(location, a) ?? Infinity) - (getDistanceKm(location, b) ?? Infinity)
        : a.name.localeCompare(b.name))
  }, [query, nearby, location])

  return <div className="content-page"><PageHeading eyebrow="Care in your community" title="Hospitals" description="Explore local hospitals, locations and listed departments." />
    <div className="directory-toolbar"><div className="directory-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search hospitals, areas, departments" /></div><button className={`button ${nearby ? 'button-primary' : 'button-outline'}`} onClick={() => { requestCurrentLocation(); setNearby(true) }}><LocateFixed size={16} /> Near me</button><select aria-label="Select area" value={location.area} onChange={(event) => { setArea(event.target.value); setNearby(false) }}>{areas.map((area) => <option key={area}>{area}</option>)}</select></div>
    {error && <p className="field-note">{error}</p>}
    {results.length ? <div className="listing-grid directory-grid">{results.map((hospital) => <Link to={`/hospitals/${hospital.id}`} className="place-card" key={hospital.id}><img src={hospital.image} alt="" loading="lazy" /><div><span className="place-rating"><Star size={13} fill="currentColor" /> {hospital.rating}</span><h3>{hospital.name}</h3><span><MapPin size={14} />{hospital.location}</span><p>{getHospitalDepartments(hospital).slice(0, 4).join(' · ')}</p>{nearby && <small className="distance-label">{formatDistance(getDistanceKm(location, hospital))}</small>}</div></Link>)}</div> : <EmptyState title="No hospitals found" message="Try a different name, area or department." />}
  </div>
}
