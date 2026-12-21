import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'
const collection = 'reviews'
export const getReviews = () => readCollection(collection)
export const getReview = (id) => getRecord(collection, id)
export const saveReview = (record) => addRecord(collection, record)
export const updateReview = (id, updates) => updateRecord(collection, id, updates)
export const deleteReview = (id) => deleteRecord(collection, id)
