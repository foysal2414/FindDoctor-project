import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'
const collection = 'appointments'
export const getAppointments = () => readCollection(collection)
export const getAppointment = (id) => getRecord(collection, id)
export const saveAppointment = (record) => addRecord(collection, record)
export const updateAppointment = (id, updates) => updateRecord(collection, id, updates)
export const deleteAppointment = (id) => deleteRecord(collection, id)
