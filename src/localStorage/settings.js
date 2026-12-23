import { readCollection, writeCollection } from './storage'
export function getSettings() {
  return readCollection('settings', [])[0] || {}
}
export function saveSettings(settings) {
  return writeCollection('settings', [settings])[0]
}
