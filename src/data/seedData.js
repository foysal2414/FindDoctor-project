import doctors from './doctors.json'
import hospitals from './hospitals.json'
import pharmacies from './pharmacies.json'
import medicines from './medicines.json'
import specializations from './specializations.json'
import symptoms from './symptoms.json'
import { readCollection, writeCollection } from '../localStorage/storage'

const SEED_KEY = 'finddoctor:seeded-v6'

export function seedDemoData() {
  try {
    if (window.localStorage.getItem(SEED_KEY)) return
    const seed = { doctors, hospitals, pharmacies, medicines, specializations, symptoms }
    Object.entries(seed).forEach(([name, records]) => {
      const current = readCollection(name)
      const existingIds = new Set(current.map((record) => record.id))
      const additions = records.filter((record) => !existingIds.has(record.id))
      if (additions.length) writeCollection(name, [...current, ...additions])
    })
    window.localStorage.setItem(SEED_KEY, 'true')
  } catch (error) {
    console.error('Unable to initialize CarePoint demo content.', error)
  }
}
