import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'
const collection = 'doctors'
export const getDoctors = () => readCollection(collection)
export const getDoctor = (id) => getRecord(collection, id)
export const saveDoctor = (record) => addRecord(collection, record)
export const updateDoctor = (id, updates) => updateRecord(collection, id, updates)
export const deleteDoctor = (id) => deleteRecord(collection, id)
