import { createId } from '../utils/id'

const PREFIX = 'finddoctor'

export function readCollection(name, fallback = []) {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}:${name}`)
    if (!raw) return fallback
    const value = JSON.parse(raw)
    return Array.isArray(value) ? value : fallback
  } catch (error) {
    console.error(`Unable to read local demo data for "${name}".`, error)
    return fallback
  }
}

export function writeCollection(name, records) {
  try {
    window.localStorage.setItem(`${PREFIX}:${name}`, JSON.stringify(records))
    return records
  } catch (error) {
    console.error(`Unable to save local demo data for "${name}".`, error)
    throw new Error('Your browser could not save this demo data. Check available storage and try again.', { cause: error })
  }
}

export function addRecord(name, record) {
  const records = readCollection(name)
  const next = { ...record, id: record.id || createId(name.slice(0, 3)) }
  writeCollection(name, [...records, next])
  return next
}

export function updateRecord(name, id, updates) {
  const records = readCollection(name)
  let updated = null
  const next = records.map((record) => {
    if (record.id !== id) return record
    updated = { ...record, ...updates, id: record.id }
    return updated
  })
  if (!updated) throw new Error(`Record "${id}" was not found in "${name}".`)
  writeCollection(name, next)
  return updated
}

export function deleteRecord(name, id) {
  const records = readCollection(name)
  const next = records.filter((record) => record.id !== id)
  if (next.length === records.length) throw new Error(`Record "${id}" was not found in "${name}".`)
  writeCollection(name, next)
}

export function getRecord(name, id) {
  return readCollection(name).find((record) => record.id === id) || null
}

export function exportDemoData() {
  const data = {}
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (key?.startsWith(`${PREFIX}:`)) {
      try {
        data[key.slice(PREFIX.length + 1)] = JSON.parse(window.localStorage.getItem(key))
      } catch (error) {
        console.error(`Skipping invalid demo data in "${key}".`, error)
      }
    }
  }
  return data
}

export function importDemoData(data, overwrite = false) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Backup must be a JSON object containing named collections.')
  }
  const entries = Object.entries(data)
  if (!entries.length || entries.some(([name, records]) =>
    !/^[a-z][a-z0-9-]*$/i.test(name) || !Array.isArray(records))) {
    throw new Error('Backup contains an invalid collection. No data was imported.')
  }
  if (!overwrite && entries.some(([name]) => readCollection(name).length > 0)) {
    throw new Error('Existing data was found. Confirm overwrite before importing this backup.')
  }
  entries.forEach(([name, records]) => writeCollection(name, records))
}
