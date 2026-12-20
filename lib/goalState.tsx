import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert } from 'react-native'
import { useAuth } from './auth'
import { goalName, type Goal } from './goals'

function useGoalState() {
  const { session, client } = useAuth()
  const [rows, set] = useState<Goal[]>()
  const [failed, fail] = useState(false)
  const previous = useRef<Goal[]>([])
  const generation = useRef(0)
  const reload = useCallback(async (celebrate = false) => {
    if (!session) return
    const request = ++generation.current
    try {
      const { data, error } = await client.from('goals').select('*,exercises(name)')
        .eq('user_id',session.user.id).order('created_at').returns<Goal[]>()
      if (request !== generation.current) return
      if (error) throw error
      const wins = data.filter(g => g.completed_at && previous.current.some(old => old.id === g.id && !old.completed_at))
      if (celebrate && wins.length) Alert.alert('🏆 Goal reached!',wins.map(goalName).join('\n'))
      previous.current = data
      set(data)
      fail(false)
    } catch { if (request === generation.current) fail(true) }
  }, [client, session])
  useEffect(() => {
    void reload()
    return () => { generation.current++ }
  }, [reload])
  return { rows, failed, reload }
}
const Context = createContext<ReturnType<typeof useGoalState> | null>(null)
export function GoalProvider({ children }: { children: ReactNode }) {
  return <Context.Provider value={useGoalState()}>{children}</Context.Provider>
}
export function useGoals() {
  return useContext(Context)!
}
