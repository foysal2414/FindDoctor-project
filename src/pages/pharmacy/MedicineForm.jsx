import { useState } from 'react'

export default function MedicineForm({ initialData = {}, submitLabel, onSubmit }) {
  const [values, setValues] = useState({
    name: initialData.name || '',
    generic: initialData.generic || '',
    manufacturer: initialData.manufacturer || '',
    category: initialData.category || '',
    price: initialData.price ?? '',
    stock: initialData.stock ?? '',
    image: initialData.image || '',
    prescriptionRequired: Boolean(initialData.prescriptionRequired),
    availability: initialData.availability !== false,
  })
  const change = (event) => {
    const { name, value, checked, type } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }
  const submit = (event) => {
    event.preventDefault()
    onSubmit({
      ...values,
      name: values.name.trim(),
      generic: values.generic.trim(),
      manufacturer: values.manufacturer.trim(),
      category: values.category.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
    })
  }
  return <form className="dashboard-form" onSubmit={submit}>
    <label>Medicine name<input name="name" value={values.name} onChange={change} maxLength="100" required /></label>
    <label>Generic name<input name="generic" value={values.generic} onChange={change} maxLength="100" required /></label>
    <label>Manufacturer<input name="manufacturer" value={values.manufacturer} onChange={change} required /></label>
    <label>Category<input name="category" value={values.category} onChange={change} placeholder="Pain relief, vitamins…" required /></label>
    <label>Price (BDT)<input name="price" type="number" min="0" step="0.01" value={values.price} onChange={change} required /></label>
    <label>Stock quantity<input name="stock" type="number" min="0" step="1" value={values.stock} onChange={change} required /></label>
    <label className="form-wide">Image URL (optional)<input name="image" type="url" value={values.image} onChange={change} placeholder="https://…" /></label>
    <label className="check-row"><input name="prescriptionRequired" type="checkbox" checked={values.prescriptionRequired} onChange={change} /> Prescription required</label>
    <label className="check-row"><input name="availability" type="checkbox" checked={values.availability} onChange={change} /> Available for listing</label>
    <div className="form-actions"><button className="button button-primary">{submitLabel}</button></div>
    <p className="demo-disclaimer form-wide">Medicine records are demo content. Prescription flags do not create a real dispensing or review workflow.</p>
  </form>
}
