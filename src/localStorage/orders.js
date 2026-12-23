import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'
const collection = 'orders'
export const getOrders = () => readCollection(collection)
export const getOrder = (id) => getRecord(collection, id)
export const saveOrder = (record) => addRecord(collection, record)
export const updateOrder = (id, updates) => updateRecord(collection, id, updates)
export const deleteOrder = (id) => deleteRecord(collection, id)
