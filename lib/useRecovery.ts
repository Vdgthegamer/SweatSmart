import { useFocusEffect } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { recovery } from './recovery'
import type { LoggedLift } from './progression'

export function useRecovery(lifts?: LoggedLift[]) {
  const [time, tick] = useState(Date.now)
  useFocusEffect(useCallback(() => {
    tick(Date.now())
    const timer = setInterval(() => tick(Date.now()),60000)
    return () => clearInterval(timer)
  },[]))
  return useMemo(() => recovery(lifts ?? [],time), [lifts,time])
}
