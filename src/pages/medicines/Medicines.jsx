import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import EmptyState from '../../components/EmptyState'
import MedicineCard from '../../components/MedicineCard'
import PageHeading from '../../components/PageHeading'
import { getMedicines } from '../../localStorage/medicines'
import { usePageTitle } from '../../utils/pageTitle'

export default function Medicines() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  usePageTitle('Medicines')
  const medicines = useMemo(() => {
    const search = query.trim().toLowerCase()
    return getMedicines().filter((medicine) => medicine.availability && Number(medicine.stock) > 0
      && (!search || `${medicine.name} ${medicine.generic} ${medicine.category} ${medicine.manufacturer}`.toLowerCase().includes(search))
      && (!category || medicine.category === category))
  }, [query, category])
  const categories = [...new Set(getMedicines().map((medicine) => medicine.category).filter(Boolean))]
  return <div className="content-page"><PageHeading eyebrow="Local pharmacy listings" title="Browse medicines" description="Search by product, generic name or category. Availability and prices are demo data." /><div className="directory-toolbar"><div className="directory-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Medicine name, generic or category" /></div><select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div><div className="symptom-disclaimer">Medicine information is not medical advice. Prescription-required products are marked; this demo does not verify prescriptions.</div>{medicines.length ? <div className="medicine-grid directory-medicine-grid">{medicines.map((medicine) => <MedicineCard medicine={medicine} key={medicine.id} />)}</div> : <EmptyState title="No medicines found" message="Try another product name or category." />}</div>
}
