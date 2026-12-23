import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LocateFixed, Search, SlidersHorizontal } from 'lucide-react'
import DoctorCard from '../../components/DoctorCard'
import EmptyState from '../../components/EmptyState'
import PageHeading from '../../components/PageHeading'
import { useLocation } from '../../context/useLocation'
import symptoms from '../../data/symptoms.json'
import specializations from '../../data/specializations.json'
import { getDoctors } from '../../localStorage/doctors'
import { readCollection } from '../../localStorage/storage'
import { getDistanceKm } from '../../utils/distance'
import { usePageTitle } from '../../utils/pageTitle'

export default function FindDoctors() {
  const [params, setParams] = useSearchParams()
  const { location, requestCurrentLocation, areas, setArea, error: locationError } = useLocation()
  const [query, setQuery] = useState(params.get('q') || '')
  const [specialization, setSpecialization] = useState(params.get('specialization') || '')
  const [area, setAreaFilter] = useState(params.get('location') || '')
  const [maxFee, setMaxFee] = useState('')
  const [minExperience, setMinExperience] = useState('')
  const [minRating, setMinRating] = useState('')
  const [availability, setAvailability] = useState('')
  const [sortBy, setSortBy] = useState('nearest')
  const [selectedSymptomIds, setSelectedSymptomIds] = useState([])
  const [symptomSearch, setSymptomSearch] = useState('')
  const [symptomMenuOpen, setSymptomMenuOpen] = useState(false)
  usePageTitle('Find doctors')

  const symptomRecords = useMemo(() => readCollection('symptoms', symptoms), [])
  const selectedSymptoms = selectedSymptomIds
    .map((id) => symptomRecords.find((item) => item.id === id))
    .filter(Boolean)
  const filteredSymptoms = symptomRecords.filter((item) => {
    const clean = symptomSearch.trim().toLowerCase()
    return !clean || `${item.name || item.symptom} ${item.category || ''} ${(item.keywords || []).join(' ')}`.toLowerCase().includes(clean)
  })
  const emergencySymptoms = selectedSymptoms.filter((item) => item.emergency)

  const doctors = useMemo(() => {
    const clean = query.trim().toLowerCase()
    const activeSymptoms = selectedSymptomIds
      .map((id) => symptomRecords.find((item) => item.id === id))
      .filter(Boolean)
    const related = symptomRecords.find(({ symptom, name }) => clean.includes(symptom || name?.toLowerCase()))?.specializations || []
    const relevanceScores = new Map()
    activeSymptoms.forEach((selected) => {
      (selected.relatedSpecializations || selected.specializations || []).forEach((specializationName) => {
        const key = specializationName.toLowerCase()
        relevanceScores.set(key, (relevanceScores.get(key) || 0) + 1)
      })
    })
    activeSymptoms.forEach((selected) => {
      if (selected.name === 'Blurred vision') {
        if (activeSymptoms.some((item) => item.name === 'Eye pain')) {
          relevanceScores.set('ophthalmology', (relevanceScores.get('ophthalmology') || 0) + 2)
        }
      }
      if (selected.name === 'Headache') {
        if (activeSymptoms.some((item) => item.name === 'Dizziness')) {
          relevanceScores.set('neurology', (relevanceScores.get('neurology') || 0) + 1)
        }
      }
    })
    let results = getDoctors().filter((doctor) => doctor.status === 'approved')
    if (clean) results = results.filter((doctor) =>
      `${doctor.name} ${doctor.specialization} ${doctor.location}`.toLowerCase().includes(clean)
      || related.includes(doctor.specialization))
    if (selectedSymptomIds.length) {
      results = results.filter((doctor) => relevanceScores.has(doctor.specialization?.toLowerCase()))
    }
    if (specialization) results = results.filter((doctor) => doctor.specialization.toLowerCase() === specialization.toLowerCase())
    if (area) results = results.filter((doctor) => doctor.location?.toLowerCase().includes(area.split(',')[0].toLowerCase()))
    if (maxFee) results = results.filter((doctor) => Number(doctor.fee) <= Number(maxFee))
    if (minExperience) results = results.filter((doctor) => Number(doctor.experience) >= Number(minExperience))
    if (minRating) results = results.filter((doctor) => Number(doctor.rating) >= Number(minRating))
    if (availability) results = results.filter((doctor) => doctor.availability?.toLowerCase() === availability.toLowerCase())
    results = [...results].sort((a, b) => {
      if (sortBy === 'relevance') {
        const scoreDifference = (relevanceScores.get(b.specialization?.toLowerCase()) || 0) - (relevanceScores.get(a.specialization?.toLowerCase()) || 0)
        if (scoreDifference) return scoreDifference
      }
      if (sortBy === 'fee') return Number(a.fee) - Number(b.fee)
      if (sortBy === 'experience') return Number(b.experience) - Number(a.experience)
      if (sortBy === 'rating') return Number(b.rating) - Number(a.rating)
      return (getDistanceKm(location, a) ?? Infinity) - (getDistanceKm(location, b) ?? Infinity)
    })
    const hasActiveFilters = Boolean(clean || selectedSymptomIds.length || specialization || area || maxFee || minExperience || minRating || availability)
    if (!hasActiveFilters) {
      const seenSpecializations = new Set()
      results = results.filter((doctor) => {
        const key = doctor.specialization?.toLowerCase()
        if (!key || seenSpecializations.has(key)) return false
        seenSpecializations.add(key)
        return true
      })
    }
    return results
  }, [query, selectedSymptomIds, symptomRecords, specialization, area, maxFee, minExperience, minRating, availability, sortBy, location])

  const applySearch = (event) => {
    event.preventDefault()
    const next = new URLSearchParams(params)
    query.trim() ? next.set('q', query.trim()) : next.delete('q')
    specialization ? next.set('specialization', specialization) : next.delete('specialization')
    area ? next.set('location', area) : next.delete('location')
    setParams(next, { replace: true })
  }

  const toggleSymptom = (id) => {
    setSelectedSymptomIds((current) => {
      const isRemoving = current.includes(id)
      const next = isRemoving ? current.filter((item) => item !== id) : [...current, id]
      if (!isRemoving) setSortBy('relevance')
      return next
    })
  }

  return (
    <div className="content-page">
      <PageHeading eyebrow="Find the right care" title="Find a doctor" description="See one doctor from every specialization, or search and filter to explore all available providers." />
      <form className="doctor-search-bar" onSubmit={applySearch}><div><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Doctor, specialization or symptom" /></div><select aria-label="Specialization" value={specialization} onChange={(event) => setSpecialization(event.target.value)}><option value="">All specializations</option>{readCollection('specializations', specializations).map((item) => <option key={item.id || item.name}>{item.name}</option>)}</select><select aria-label="Area" value={area} onChange={(event) => setAreaFilter(event.target.value)}><option value="">All areas</option>{areas.map((item) => <option key={item}>{item}</option>)}</select><button className="button button-primary"><Search size={16} /> Search</button></form>
      <section className="symptom-selector" aria-label="Multiple symptom selection">
        <div className="symptom-selector-heading">
          <div><strong>Search by symptoms</strong><small>Select multiple symptoms for a broader relevance match.</small></div>
          {selectedSymptomIds.length > 0 && <button type="button" className="symptom-clear" onClick={() => setSelectedSymptomIds([])}>Clear all</button>}
        </div>
        <div className="symptom-selected">
          {selectedSymptoms.map((item) => (
            <button type="button" className="symptom-chip" key={item.id} onClick={() => toggleSymptom(item.id)} aria-label={`Remove ${item.name || item.symptom}`}>
              {item.name || item.symptom} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
        <div className="symptom-dropdown">
          <button type="button" className="symptom-dropdown-toggle" onClick={() => setSymptomMenuOpen((open) => !open)} aria-expanded={symptomMenuOpen}>
            <Search size={15} /> {symptomMenuOpen ? 'Close symptom list' : 'Choose symptoms'}
          </button>
          {symptomMenuOpen && (
            <div className="symptom-dropdown-menu">
              <input aria-label="Search symptoms" value={symptomSearch} onChange={(event) => setSymptomSearch(event.target.value)} placeholder="Search symptoms…" />
              <div className="symptom-options">
                {filteredSymptoms.length ? filteredSymptoms.map((item) => (
                  <label key={item.id} className={selectedSymptomIds.includes(item.id) ? 'is-selected' : ''}>
                    <input type="checkbox" checked={selectedSymptomIds.includes(item.id)} onChange={() => toggleSymptom(item.id)} />
                    <span><strong>{item.name || item.symptom}</strong><small>{item.category}</small></span>
                  </label>
                )) : <p className="symptom-empty">No symptoms match your search.</p>}
              </div>
            </div>
          )}
        </div>
      </section>
      {emergencySymptoms.length > 0 && (
        <div className="emergency-care-warning" role="alert">
          <strong>Seek urgent medical care if symptoms are severe or sudden.</strong>
          <span>For severe chest pain, severe breathing difficulty, sudden weakness or other emergencies, contact local emergency services now.</span>
        </div>
      )}
      <div className="symptom-disclaimer"><SlidersHorizontal size={15} /><span>Symptom matching helps you discover relevant medical specialists. It does not diagnose medical conditions or replace professional medical advice.</span></div>
      <div className="doctor-results-layout">
        <aside className="filter-panel"><div className="filter-title"><SlidersHorizontal size={17} /><strong>Filters</strong><button type="button" onClick={() => { setMaxFee(''); setMinExperience(''); setMinRating(''); setAvailability(''); setAreaFilter(''); setSpecialization(''); setQuery(''); setSelectedSymptomIds([]) }}>Clear</button></div>
          <label>Maximum consultation fee<select value={maxFee} onChange={(event) => setMaxFee(event.target.value)}><option value="">Any fee</option><option value="800">Up to ৳800</option><option value="1000">Up to ৳1,000</option><option value="1500">Up to ৳1,500</option><option value="2000">Up to ৳2,000</option></select></label>
          <label>Minimum experience<select value={minExperience} onChange={(event) => setMinExperience(event.target.value)}><option value="">Any experience</option><option value="5">5+ years</option><option value="10">10+ years</option><option value="15">15+ years</option></select></label>
          <label>Minimum rating<select value={minRating} onChange={(event) => setMinRating(event.target.value)}><option value="">Any rating</option><option value="4">4+ stars</option><option value="4.5">4.5+ stars</option></select></label>
          <label>Availability<select value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="">Any time</option><option>Today</option><option>Tomorrow</option></select></label>
          <button type="button" className="location-button" onClick={requestCurrentLocation}><LocateFixed size={15} /> Use my location</button>
          {locationError && <p className="field-note">{locationError}</p>}
          <p className="field-note">Current area: {location.area}. <select aria-label="Manual area" value={location.area} onChange={(event) => setArea(event.target.value)}>{areas.map((item) => <option key={item}>{item}</option>)}</select></p>
        </aside>
        <section className="doctor-results"><div className="results-toolbar"><span><strong>{doctors.length}</strong> providers found</span><label>Sort by<select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>{selectedSymptomIds.length > 0 && <option value="relevance">Symptom relevance</option>}<option value="nearest">Nearest</option><option value="fee">Lowest fee</option><option value="experience">Experience</option><option value="rating">Highest rated</option></select></label></div>
          {doctors.length ? <div className="doctor-grid results-grid">{doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}</div> : <EmptyState title="No providers found" message="Try a different search term or adjust your filters." />}
        </section>
      </div>
    </div>
  )
}
