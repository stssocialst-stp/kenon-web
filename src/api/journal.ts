/**
 * Journal ("Registo de atividades"): client-side list of the async mutations
 * started in this browser tab, with their live status. Rendered in the drawer
 * opened from the clock icon in the top bar.
 */
import { useSyncExternalStore } from 'react'

export type JournalStatus = 'pending' | 'success' | 'error' | 'timeout'

export interface JournalEntry {
  clientMutationId: string
  label: string
  status: JournalStatus
  startedAt: number
  finishedAt?: number
  error?: string
}

let entries: JournalEntry[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const journal = {
  add(entry: Omit<JournalEntry, 'status' | 'startedAt'>) {
    entries = [{ ...entry, status: 'pending' as const, startedAt: Date.now() }, ...entries].slice(0, 50)
    emit()
  },
  update(clientMutationId: string, patch: Partial<JournalEntry>) {
    entries = entries.map((e) => (e.clientMutationId === clientMutationId ? { ...e, ...patch } : e))
    emit()
  },
  clear() {
    entries = []
    emit()
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  getSnapshot: () => entries,
}

export function useJournal() {
  return useSyncExternalStore(journal.subscribe, journal.getSnapshot)
}
