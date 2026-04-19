import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { WeightLog, MealLog, WorkoutLog, WaterLog, SleepLog } from '@/lib/database.types'

interface HealthState {
  todayWeight: WeightLog | null
  weightHistory: WeightLog[]
  todayMeals: MealLog[]
  todayWorkouts: WorkoutLog[]
  todayWater: WaterLog | null
  todaySleep: SleepLog | null
  loading: boolean

  fetchTodayData: (userId: string, date: string) => Promise<void>
  fetchWeightHistory: (userId: string) => Promise<void>
  addWeightLog: (userId: string, data: { weight_kg: number; date: string; note?: string }) => Promise<void>
  addMealLog: (
    userId: string,
    data: {
      name: string
      meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
      calories?: number
      carbs_g?: number
      protein_g?: number
      fat_g?: number
      date: string
      note?: string
    }
  ) => Promise<void>
  deleteMealLog: (id: string) => Promise<void>
  addWorkoutLog: (
    userId: string,
    data: {
      name: string
      workout_type: 'cardio' | 'strength' | 'flexibility' | 'other'
      duration_min?: number
      calories_burned?: number
      date: string
      note?: string
    }
  ) => Promise<void>
  deleteWorkoutLog: (id: string) => Promise<void>
  upsertWaterLog: (userId: string, date: string, cups: number, goalCups?: number) => Promise<void>
  addSleepLog: (userId: string, data: { date: string; hours: number; quality?: number }) => Promise<void>
  subscribeRealtime: (userId: string, date: string) => () => void
}

export const useHealthStore = create<HealthState>((set, get) => ({
  todayWeight: null,
  weightHistory: [],
  todayMeals: [],
  todayWorkouts: [],
  todayWater: null,
  todaySleep: null,
  loading: false,

  fetchTodayData: async (userId, date) => {
    set({ loading: true })
    const [weights, meals, workouts, waters, sleeps] = await Promise.all([
      supabase
        .from('weight_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .order('created_at', { ascending: false })
        .limit(1),
      supabase
        .from('meal_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .order('created_at', { ascending: true }),
      supabase
        .from('workout_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .order('created_at', { ascending: true }),
      supabase
        .from('water_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .maybeSingle(),
      supabase
        .from('sleep_logs')
        .select('*')
        .eq('user_id', userId)
        .eq('date', date)
        .order('created_at', { ascending: false })
        .limit(1),
    ])
    set({
      todayWeight: weights.data?.[0] ?? null,
      todayMeals: meals.data ?? [],
      todayWorkouts: workouts.data ?? [],
      todayWater: waters.data ?? null,
      todaySleep: sleeps.data?.[0] ?? null,
      loading: false,
    })
  },

  fetchWeightHistory: async (userId) => {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const fromDate = thirtyDaysAgo.toISOString().split('T')[0]
    const { data } = await supabase
      .from('weight_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('date', fromDate)
      .order('date', { ascending: true })
    set({ weightHistory: data ?? [] })
  },

  addWeightLog: async (userId, data) => {
    const { data: row } = await supabase
      .from('weight_logs')
      .insert({ user_id: userId, ...data })
      .select()
      .single()
    if (row) {
      set({ todayWeight: row })
      set((state) => ({
        weightHistory: [...state.weightHistory.filter((w) => w.date !== row.date), row].sort(
          (a, b) => a.date.localeCompare(b.date)
        ),
      }))
    }
  },

  addMealLog: async (userId, data) => {
    const { data: row } = await supabase
      .from('meal_logs')
      .insert({ user_id: userId, ...data })
      .select()
      .single()
    if (row) {
      set((state) => ({ todayMeals: [...state.todayMeals, row] }))
    }
  },

  deleteMealLog: async (id) => {
    await supabase.from('meal_logs').delete().eq('id', id)
    set((state) => ({ todayMeals: state.todayMeals.filter((m) => m.id !== id) }))
  },

  addWorkoutLog: async (userId, data) => {
    const { data: row } = await supabase
      .from('workout_logs')
      .insert({ user_id: userId, ...data })
      .select()
      .single()
    if (row) {
      set((state) => ({ todayWorkouts: [...state.todayWorkouts, row] }))
    }
  },

  deleteWorkoutLog: async (id) => {
    await supabase.from('workout_logs').delete().eq('id', id)
    set((state) => ({ todayWorkouts: state.todayWorkouts.filter((w) => w.id !== id) }))
  },

  upsertWaterLog: async (userId, date, cups, goalCups = 8) => {
    const { data: row } = await supabase
      .from('water_logs')
      .upsert({ user_id: userId, date, cups, goal_cups: goalCups }, { onConflict: 'user_id,date' })
      .select()
      .single()
    if (row) {
      set({ todayWater: row })
    }
  },

  addSleepLog: async (userId, data) => {
    const { data: row } = await supabase
      .from('sleep_logs')
      .insert({ user_id: userId, ...data })
      .select()
      .single()
    if (row) {
      set({ todaySleep: row })
    }
  },

  subscribeRealtime: (userId, date) => {
    const refetch = () => {
      get().fetchTodayData(userId, date)
      get().fetchWeightHistory(userId)
    }

    const channel = supabase
      .channel('health-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'weight_logs', filter: `user_id=eq.${userId}` }, refetch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meal_logs', filter: `user_id=eq.${userId}` }, refetch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workout_logs', filter: `user_id=eq.${userId}` }, refetch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'water_logs', filter: `user_id=eq.${userId}` }, refetch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sleep_logs', filter: `user_id=eq.${userId}` }, refetch)
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },
}))
