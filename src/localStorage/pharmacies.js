import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'
const collection = 'pharmacies'
export const getPharmacies = () => readCollection(collection)
export const getPharmacy = (id) => getRecord(collection, id)
export const savePharmacy = (record) => addRecord(collection, record)
export const updatePharmacy = (id, updates) => updateRecord(collection, id, updates)
export const deletePharmacy = (id) => deleteRecord(collection, id)
