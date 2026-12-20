import { useGoals } from '../lib/goalState'
import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { useAuth } from './auth'
import type { Measurement } from './dates'
import type { Unit } from './weight'

type History = { units: Unit; bodyweight_kg: number | null; rows: Measurement[] }

export function useWeights(userId: string) {
  const goals = useGoals()
  const { client } = useAuth()
  const [history, setHistory] = useState<History | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  useFocusEffect(useCallback(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      setFailed(false)
      setHistory(null)
      try {
        const { data, error } = await client.from('profiles').select('units,bodyweight_kg')
          .eq('id', userId).abortSignal(signal).single<Omit<History, 'rows'>>()
        if (error) throw error
        const rows: Measurement[] = []
        // Page by date so a custom range can include more than 1,000 days.
        while (!signal.aborted) {
          let query = client.from('bodyweight_logs').select('measured_on,weight_kg')
            .eq('user_id', userId).order('measured_on').limit(500)
          if (rows.length) query = query.gt('measured_on', rows[rows.length - 1].measured_on)
          const page = await query.abortSignal(signal).returns<Measurement[]>()
          if (page.error) throw page.error
          rows.push(...page.data)
          if (page.data.length < 500) break
        }
        if (!signal.aborted) setHistory({ ...data, rows })
      } catch {
        if (!signal.aborted) setFailed(true)
      }
    }
    void load()
    return () => controller.abort()
  }, [client, userId, attempt]))

  async function save(row: Measurement) {
    setSaving(true)
    try {
      const { error } = await client.from('bodyweight_logs')
        .upsert({ ...row, user_id: userId }, { onConflict: 'user_id,measured_on' })
      if (error) throw error
      void goals.reload(true)
      setHistory(current => {
        if (!current) return null
        const rows = current.rows.filter(r => r.measured_on !== row.measured_on)
        rows.push(row)
        rows.sort((a, b) => a.measured_on.localeCompare(b.measured_on))
        return { ...current, rows, bodyweight_kg: rows[rows.length - 1].weight_kg }
      })
    } finally {
      setSaving(false)
    }
  }

  async function removeWeights(selected: Measurement[]) {
    if (!selected.length) return
    setDeleting(true)
    try {
      // Bound the request URL and protect entries edited on another device.
      for (let i = 0; i < selected.length; i += 30) {
        const batch = selected.slice(i, i + 30)
        const filters = batch.map(row => `and(measured_on.eq.${row.measured_on},weight_kg.eq.${row.weight_kg})`)
        const { data, error } = await client.from('bodyweight_logs').delete()
          .eq('user_id', userId).or(filters.join(',')).select('measured_on')
        if (error || data.length !== batch.length) throw new Error('Could not confirm all deletions')
      }
      const deleted = new Set(selected.map(row => row.measured_on))
      setHistory(current => {
        if (!current) return null
        const rows = current.rows.filter(row => !deleted.has(row.measured_on))
        return { ...current, rows, bodyweight_kg: rows.at(-1)?.weight_kg ?? null }
      })
    } finally {
      void goals.reload()
      setDeleting(false)
    }
  }

  return { history, failed, saving, save, deleting, removeWeights, retry: () => setAttempt(n => n + 1) }
}
