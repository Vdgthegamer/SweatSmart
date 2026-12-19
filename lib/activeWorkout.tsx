import { createContext, useContext, useState, type ReactNode } from 'react'
import { randomUUID } from 'expo-crypto'
import type { Draft, Exercise } from './workout'

type Session = Draft & { exercises: Exercise[] }
type Setup = Omit<Session, 'id' | 'blocks'>

function useSessionState() {
  const [draft, setDraft] = useState<Session | null>(null)
  const [message, setMessage] = useState('')
  return {
    draft, message, setMessage,
    start(setup: Setup) {
      setMessage('')
      setDraft({ ...setup, id: randomUUID(), blocks: [] })
    },
    update(blocks: Draft['blocks']) {
      setDraft(current => current && { ...current, blocks })
    },
    exit(result: string) {
      setMessage(result)
      setDraft(null)
    },
  }
}

const Context = createContext<ReturnType<typeof useSessionState> | null>(null)

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const state = useSessionState()
  return <Context.Provider value={state}>{children}</Context.Provider>
}

export function useActiveWorkout() {
  const state = useContext(Context)
  if (!state) throw new Error('Missing workout provider')
  return state
}
