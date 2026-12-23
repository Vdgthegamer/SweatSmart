import { useSync } from '../lib/sync'
import { savedCard } from '../lib/shareCard'
import { ShareWorkout } from './share/ShareWorkout'
import { activityText } from '../lib/activities'
import { useAuth } from '../lib/auth'
import { useTraining } from '../lib/useTraining'
import { useGoals } from '../lib/goalState'
import { collection } from '../lib/collection'
import { useCompactLayout } from '../lib/useCompactLayout'
import { RoutineEditor } from './RoutineEditor'
import { fromWorkout } from '../lib/routines'
import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import Animated, { FadeInDown, FadeInUp, useAnimatedProps, useReducedMotion, ZoomIn } from 'react-native-reanimated'
import Svg, { Circle, Path } from 'react-native-svg'
import * as Haptics from 'expo-haptics'
import type { Badge } from '../lib/achievements'
import { useActiveWorkout } from '../lib/activeWorkout'
import { dayKey } from '../lib/dates'
import { highlights } from '../lib/highlights'
import { useTheme } from '../lib/theme'
import type { Draft } from '../lib/workout'
import { Action } from './Action'
import { BadgeCard } from './BadgeCard'
import { BadgeReveal } from './BadgeReveal'
import { Burst, CountUp, useProgress } from './Celebration'
import { Section } from './Section'

const Check = Animated.createAnimatedComponent(Path)

function SuccessMark() {
  const { colors } = useTheme()
  const progress = useProgress(460, 100)
  const props = useAnimatedProps(() => ({ strokeDashoffset: 80 * (1 - progress.get()) }))
  return (
    <Animated.View entering={ZoomIn.springify().damping(12)}>
      <Svg width={98} height={98} viewBox="0 0 100 100">
        <Circle cx={50} cy={50} r={48} fill={colors.accent} />
        <Check d="M25 51 L43 68 L76 32" stroke={colors.onAccent} strokeWidth={8} strokeLinecap="round"
          strokeLinejoin="round" strokeDasharray={[80, 80]} fill="none" animatedProps={props} />
      </Svg>
    </Animated.View>
  )
}

function UnlockSequence({ badges }: { badges: Badge[] }) {
  const { colors } = useTheme()
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (index >= badges.length || reduced) return
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
    const timer = setTimeout(() => setIndex(i => i + 1), 2150)
    return () => clearTimeout(timer)
  }, [badges.length, index, reduced])
  if (reduced || !badges[index]) return null
  return (
    <Animated.View entering={FadeInUp.duration(210)}
      style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, justifyContent: 'center' }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Continue to workout summary"
        onPress={() => setIndex(badges.length)} className="flex-1 items-center justify-center gap-6 px-5">
        <BadgeReveal key={badges[index].title} badge={badges[index]} />
        <Text style={{ color: colors.muted }}>Tap to continue</Text>
      </Pressable>
    </Animated.View>
  )
}

function Totals({ draft }: { draft: Draft }) {
  const { colors } = useTheme()
  const compact = useCompactLayout()
  const sets = draft.blocks.flatMap(b => b.sets)
  const totals = { Exercises: draft.blocks.length, Sets: sets.length, Reps: sets.reduce((sum, s) => sum + Number(s.reps), 0) }
  return (
    <View className={compact ? "gap-4 rounded-2xl border py-5" : "flex-row rounded-2xl border py-5"} style={{ backgroundColor: colors.card, borderColor: colors.border }}>
      {Object.entries(totals).map(([label, value], i) => (
        <Animated.View key={label} entering={FadeInDown.delay(360 + i * 110)} style={{ flex: compact ? undefined : 1, paddingHorizontal: 4 }}>
          <CountUp value={value} delay={410 + i * 110} />
          <Text className="text-center text-sm" style={{ color: colors.muted }}>{label}</Text>
        </Animated.View>
      ))}
    </View>
  )
}

export function WorkoutSummary({ draft }: { draft: Draft }) {
  const { colors } = useTheme()
  const { pending } = useSync()
  const queued = pending.some(row=>row.p_id===draft.id)
  const [editing, edit] = useState(false)
  const [savedRoutine, mark] = useState(false)
  const { history, historyFailed, retryHistory, done } = useActiveWorkout()
  const [intro, setIntro] = useState(true)
  const { data, failed, retry } = useTraining(useAuth().session!.user.id, true)
  const goals = useGoals()
  const records = useMemo(() => history ? highlights(draft, history, dayKey(new Date())).records : [], [draft, history])
  const results = useMemo(() => {
    if (queued || !history || !data || !goals.rows) return null
    const today = dayKey(new Date())
    const workouts = data.workouts.filter(w => w.id !== draft.id)
    const before = collection({ ...data, workouts, days: workouts.map(w => w.performed_on),
      lifts: data.lifts.filter(l => l.workout_id !== draft.id) }, today, history.completed ?? [])
    const after = collection(data, today, goals.rows.flatMap(g => g.completed_at ? [g.completed_at] : []))
    return { records,
      unlocked: after.filter((badge,i) => badge.earned && !before[i].earned) }
  }, [draft, history, data, goals.rows, records, queued])
  useEffect(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
    const timer = setTimeout(() => setIntro(false), 1850)
    return () => clearTimeout(timer)
  }, [])
  return (
    <View className="flex-1">
      <ScrollView contentContainerClassName="gap-5 px-5 py-6">
        <View className="items-center gap-3">
          <SuccessMark />
          <Animated.View entering={FadeInUp.delay(180).duration(340)}>
            <Text accessibilityRole="header" className="text-center text-3xl font-bold" style={{ color: colors.text }}>
              Workout complete
            </Text>
            <Text className="mt-1 text-center font-semibold" style={{ color: colors.accent }}>{draft.type} · {draft.date}</Text>
          </Animated.View>
          <Text style={{ color: colors.muted }}>Another session in the books. Keep it up!</Text>
        </View>
        {!!draft.blocks.length && <Totals draft={draft} />}
        {draft.activities?.map((a,i) => <Text key={i} style={{ color:colors.text }}>{activityText(a)}</Text>)}
        {queued ? <Section title="Saved on this device">
          <Text style={{color:colors.muted}}>Open SweatSmart when connected to sync automatically. Check your records in the calendar after sync.</Text>
        </Section> : historyFailed || failed || goals.failed ? (
          <Section title="Workout saved">
            <Text style={{ color: colors.text }}>Could not check records or badges.</Text>
            <Action label="Retry highlights" disabled={false} onPress={() => { retryHistory(); retry(); void goals.reload() }} />
          </Section>
        ) : !results ? <ActivityIndicator accessibilityLabel="Checking records and badges" color={colors.accent} /> : (
          <>
            {!!draft.blocks.length && <Animated.View entering={FadeInDown.delay(680)}>
              <Section title={`Personal records · ${results.records.length}`}>
                {!results.records.length && <Text style={{ color: colors.muted }}>No new records this workout.</Text>}
                {results.records.map((r, i) => (
                  <View key={i} className="gap-1">
                    <Text className="font-semibold" style={{ color: colors.text }}>{r.name} · {r.metric}</Text>
                    <Text style={{ color: colors.accent }}>{r.previous} → {r.value} {r.suffix} · Set {r.index + 1}</Text>
                  </View>
                ))}
              </Section>
            </Animated.View>}
            {results.unlocked.length > 0 && (
              <Animated.View entering={FadeInDown.delay(820)} style={{ gap: 12 }}>
                <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.muted }}>
                  Achievements unlocked · {results.unlocked.length}
                </Text>
                {results.unlocked.map(badge => <BadgeCard key={badge.title} badge={badge} />)}
              </Animated.View>
            )}
          </>
        )}
        <ShareWorkout data={savedCard(draft, queued ? [] : records)} />
        {!queued && !!draft.blocks.length && <Action label={savedRoutine ? 'Routine saved' : draft.activities?.length ? 'Save lifts as routine' : 'Save as routine'} disabled={savedRoutine} onPress={() => edit(true)} />}
        {editing && <RoutineEditor initial={fromWorkout(draft)} exercises={draft.blocks.map(b => b.exercise)}
          close={saved => { edit(false); mark(saved) }} />}
      </ScrollView>
      <View className="px-5 py-3">
        <Action label="Done" disabled={false} onPress={done} />
      </View>
      {intro && <Burst kind="confetti" delay={100} />}
      {!intro && results && results.unlocked.length > 0 && <UnlockSequence badges={results.unlocked} />}
    </View>
  )
}
