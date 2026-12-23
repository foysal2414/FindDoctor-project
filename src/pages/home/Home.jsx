import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Clock3, HeartHandshake, MapPin, Search, ShieldCheck, Star, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import PageHeading from '../../components/PageHeading'
import DoctorCard from '../../components/DoctorCard'
import MedicineCard from '../../components/MedicineCard'
import { useLocation } from '../../context/useLocation'
import { getDoctors } from '../../localStorage/doctors'
import { getHospitals } from '../../localStorage/hospitals'
import { getHospitalDepartments } from '../../utils/doctorHospitals'
import { getPharmacies } from '../../localStorage/pharmacies'
import { getMedicines } from '../../localStorage/medicines'
import specializations from '../../data/specializations.json'
import { getSettings } from '../../localStorage/settings'
import { readCollection } from '../../localStorage/storage'
import { usePageTitle } from '../../utils/pageTitle'
import heroImage from '../../assets/caring-doctor.png'

export default function Home() {
  const [query, setQuery] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [area, setArea] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  usePageTitle('Care, made easier')
  const homepage = getSettings().homepageContent || {}
  const publicSpecializations = readCollection('specializations', specializations)
  const selectFeatured = (items, selected, limit) => {
    const available = items.filter((item) => item.status === 'approved')
    return selected?.length ? selected.map((id) => available.find((item) => item.id === id)).filter(Boolean).slice(0, limit) : available.slice(0, limit)
  }
  const doctors = selectFeatured(getDoctors(), homepage.doctors, 3)
  const hospitals = selectFeatured(getHospitals(), homepage.hospitals, 3)
  const pharmacies = selectFeatured(getPharmacies(), homepage.pharmacies, 3)
  const medicines = homepage.medicines?.length
    ? homepage.medicines.map((id) => getMedicines().find((item) => item.id === id)).filter((item) => item?.availability).slice(0, 4)
    : getMedicines().filter((item) => item.availability).slice(0, 4)
  const featuredSpecializations = homepage.specializations?.length
    ? homepage.specializations.map((name) => publicSpecializations.find((item) => (item.id || item.name) === name)).filter(Boolean)
    : publicSpecializations.slice(0, 6)

  const search = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (specialization) params.set('specialization', specialization)
    if (area) params.set('location', area)
    navigate(`/doctors?${params.toString()}`)
  }

  return (
    <div className="home-page">

      <section className="hero-section">
        <img className="hero-background" src={heroImage} alt="" />
        <div className="hero-content">
          <h1>{homepage.title || <>Find the care <br />you <em>deserve</em></>}</h1>
          <p>{homepage.description || 'Discover trusted doctors, nearby hospitals and local pharmacies — all in one place.'}</p>
          <form className="hero-search" onSubmit={search}>
            <label className="hero-search-query"><span>What are you looking for?</span><div><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Doctor name or symptom" /></div></label>
            <label><span>Specialization</span><select value={specialization} onChange={(event) => setSpecialization(event.target.value)}><option value="">All specialties</option>{publicSpecializations.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
            <label><span>Your area</span><select value={area} onChange={(event) => setArea(event.target.value)}><option value="">Any area</option>{location.areas.map((item) => <option key={item}>{item}</option>)}</select></label>
            <button type="submit" className="button button-primary hero-search-submit"><Search size={16} /> Search</button>
          </form>
          <div className="hero-popular"><span>Popular:</span>{['Cardiology', 'Neurology', 'Pediatrics'].map((item) => <button type="button" key={item} onClick={() => navigate(`/doctors?specialization=${encodeURIComponent(item)}`)}>{item}</button>)}</div>
          <div className="hero-trust"><span><ShieldCheck size={16} /> Thoughtfully curated providers</span><span><BadgeCheck size={16} /> Verified listings</span></div>
        </div>
      </section>

      <section className="home-section specialization-section">
        <PageHeading eyebrow="Explore care" title="Find the right specialist" description="Browse by specialty and find a provider who fits your needs." action={<Link className="text-link" to="/specializations">View all <ArrowRight size={15} /></Link>} />
        <div className="specialization-grid">{featuredSpecializations.map((item, index) => <Link className="specialization-tile" to={`/doctors?specialization=${encodeURIComponent(item.name)}`} key={item.name}><span className={`specialization-symbol tint-${index % 4}`}><Stethoscope size={21} /></span><strong>{item.name}</strong><small>{item.description}</small><ArrowRight size={16} className="tile-arrow" /></Link>)}</div>
      </section>

      <section className="home-section muted-section">
        <PageHeading eyebrow="Care you can trust" title="Featured doctors" description="Meet local clinicians ready to help you take the next step." action={<Link className="text-link" to="/doctors">Explore doctors <ArrowRight size={15} /></Link>} />
        <div className="doctor-grid">{doctors.map((doctor) => <DoctorCard doctor={doctor} key={doctor.id} />)}</div>
      </section>

      <section className="home-section">
        <PageHeading eyebrow="Care in your community" title="Nearby hospitals" description="Explore local hospitals and the departments they offer." action={<Link className="text-link" to="/hospitals">All hospitals <ArrowRight size={15} /></Link>} />
        <div className="listing-grid">{hospitals.map((hospital) => <Link to={`/hospitals/${hospital.id}`} className="place-card" key={hospital.id}><img src={hospital.image} alt="" loading="lazy" /><div><span className="place-rating"><Star size={13} fill="currentColor" /> {hospital.rating}</span><h3>{hospital.name}</h3><span><MapPin size={14} />{hospital.location}</span><p>{getHospitalDepartments(hospital).slice(0, 3).join(' · ')}</p></div></Link>)}</div>
      </section>

      <section className="home-section muted-section">
        <PageHeading eyebrow="Your neighborhood" title="Pharmacies near you" description="Find local pharmacies and browse available products." action={<Link className="text-link" to="/pharmacies">All pharmacies <ArrowRight size={15} /></Link>} />
        <div className="listing-grid">{pharmacies.map((pharmacy) => <Link to={`/pharmacies/${pharmacy.id}`} className="place-card" key={pharmacy.id}><img src={pharmacy.image} alt="" loading="lazy" /><div><span className="place-rating"><Star size={13} fill="currentColor" /> {pharmacy.rating}</span><h3>{pharmacy.name}</h3><span><MapPin size={14} />{pharmacy.location}</span><p><Clock3 size={14} /> Delivery estimate {pharmacy.delivery || 'varies'}</p></div></Link>)}</div>
      </section>

      <section className="home-section">
        <PageHeading eyebrow="Browse products" title="Popular medicines" description="Find listed products from participating local pharmacies." action={<Link className="text-link" to="/medicines">Browse medicines <ArrowRight size={15} /></Link>} />
        <div className="medicine-grid">{medicines.map((medicine) => <MedicineCard medicine={medicine} key={medicine.id} />)}</div>
      </section>

      <section className="how-section">
        <div className="how-inner"><span className="eyebrow">A simpler way to start</span><h2>Care is easier when it’s all connected.</h2><p>From finding a local specialist to exploring a nearby pharmacy, start with the information you need.</p><div className="how-steps"><div><span>01</span><strong>Search locally</strong><small>Explore providers and services around your area.</small></div><div><span>02</span><strong>Compare options</strong><small>Review profiles, locations and service details.</small></div><div><span>03</span><strong>Take the next step</strong><small>Sign in to use demo booking and ordering tools.</small></div></div><Link className="button button-primary" to="/doctors">Find a doctor <ArrowRight size={15} /></Link></div>
      </section>

      <section className="home-section why-section"><PageHeading eyebrow="Why CarePoint" title="Clear information. More confident choices." description="A convenient demo directory designed around the way people find local care." /><div className="why-grid"><article><ShieldCheck /><h3>Helpful provider details</h3><p>Browse profiles, specialties, locations and contact details in one place.</p></article><article><MapPin /><h3>Local options</h3><p>Explore nearby providers using area selection or optional browser location.</p></article><article><HeartHandshake /><h3>Designed for people</h3><p>Simple search and clear navigation make local information easier to explore.</p></article></div></section>

      <section className="testimonial-section"><div className="testimonial-card"><span className="testimonial-stars">★★★★★</span><blockquote>“It’s much easier to see what’s available nearby and compare options in one place.”</blockquote><div className="testimonial-person"><span>R</span><div><strong>Raisa M.</strong><small>CarePoint demo visitor</small></div></div><small className="testimonial-disclaimer">Illustrative demo testimonial</small></div></section>
    </div>
  )
}
