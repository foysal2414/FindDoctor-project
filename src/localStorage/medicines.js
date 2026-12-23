import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'
const collection = 'medicines'
export const getMedicines = () => readCollection(collection)
export const getMedicine = (id) => getRecord(collection, id)
export const saveMedicine = (record) => addRecord(collection, record)
export const updateMedicine = (id, updates) => updateRecord(collection, id, updates)
export const deleteMedicine = (id) => deleteRecord(collection, id)
