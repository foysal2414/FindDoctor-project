import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'
const collection = 'hospitals'
export const getHospitals = () => readCollection(collection)
export const getHospital = (id) => getRecord(collection, id)
export const saveHospital = (record) => addRecord(collection, record)
export const updateHospital = (id, updates) => updateRecord(collection, id, updates)
export const deleteHospital = (id) => deleteRecord(collection, id)
