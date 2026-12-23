import { addRecord, deleteRecord, getRecord, readCollection, updateRecord } from './storage'

const collection = 'users'
export const getUsers = () => readCollection(collection)
export const getUser = (id) => getRecord(collection, id)
export const saveUser = (user) => addRecord(collection, user)
export const updateUser = (id, updates) => updateRecord(collection, id, updates)
export const deleteUser = (id) => deleteRecord(collection, id)
