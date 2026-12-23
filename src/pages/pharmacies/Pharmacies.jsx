import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LocateFixed, MapPin, Search, Star } from 'lucide-react'
import EmptyState from '../../components/EmptyState'
import PageHeading from '../../components/PageHeading'
import { useLocation } from '../../context/useLocation'
import { getPharmacies } from '../../localStorage/pharmacies'
import { getDistanceKm, formatDistance } from '../../utils/distance'
import { usePageTitle } from '../../utils/pageTitle'

export default function Pharmacies() {
  const [query, setQuery] = useState('')
  const [nearby, setNearby] = useState(false)
  const { location, requestCurrentLocation, error, areas, setArea } = useLocation()
  usePageTitle('Pharmacies')
  const results = useMemo(() => {
    const search = query.trim().toLowerCase()
    return getPharmacies().filter((pharmacy) => pharmacy.status === 'approved'
      && (!search || `${pharmacy.name} ${pharmacy.location} ${pharmacy.area || ''}`.toLowerCase().includes(search)))
      .sort((a, b) => nearby
        ? (getDistanceKm(location, a) ?? Infinity) - (getDistanceKm(location, b) ?? Infinity)
        : a.name.localeCompare(b.name))
  }, [query, nearby, location])

  return <div className="content-page"><PageHeading eyebrow="Your neighborhood" title="Nearby pharmacies" description="Search pharmacy listings by name or area, or sort by your current location." />
    <div className="directory-toolbar"><div className="directory-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pharmacy name or area" /></div><button className={`button ${nearby ? 'button-primary' : 'button-outline'}`} onClick={() => { requestCurrentLocation(); setNearby(true) }}><LocateFixed size={16} /> Near me</button><select aria-label="Select area" value={location.area} onChange={(event) => { setArea(event.target.value); setNearby(false) }}>{areas.map((area) => <option key={area}>{area}</option>)}</select></div>
    {error && <p className="field-note">{error}</p>}
    {results.length ? <div className="listing-grid directory-grid">{results.map((pharmacy) => <Link to={`/pharmacies/${pharmacy.id}`} className="place-card" key={pharmacy.id}><img src={pharmacy.image} alt="" loading="lazy" /><div><span className="place-rating"><Star size={13} fill="currentColor" /> {pharmacy.rating}</span><h3>{pharmacy.name}</h3><span><MapPin size={14} />{pharmacy.location}</span><p>Delivery estimate: {pharmacy.delivery || 'Check with pharmacy'}</p>{nearby && <small className="distance-label">{formatDistance(getDistanceKm(location, pharmacy))}</small>}</div></Link>)}</div> : <EmptyState title="No pharmacies found" message="Try a different pharmacy name or area." />}
  </div>
}
