import { addRecord, readCollection } from './storage'
export const getActivity = () => readCollection('activity')
export const logActivity = (action, actorId = 'demo') => addRecord('activity', {
  action, actorId, createdAt: new Date().toISOString(),
})
