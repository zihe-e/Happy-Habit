import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { Todo } from '@/lib/database.types'

interface TodoState {
  todos: Todo[]
  loading: boolean
  fetchTodos: (userId: string) => Promise<void>
  addTodo: (
    userId: string,
    title: string,
    dueDate?: string,
    opts?: {
      priority?: 'high' | 'medium' | 'low'
      repeat?: 'daily' | 'weekly' | 'monthly' | 'none'
      category?: string
      cost?: number
    }
  ) => Promise<void>
  toggleTodo: (id: string, completed: boolean) => Promise<void>
  updateTodo: (
    id: string,
    patch: Partial<Pick<Todo, 'title' | 'due_date' | 'priority' | 'repeat' | 'category' | 'cost' | 'completed'>>
  ) => Promise<void>
  deleteTodo: (id: string) => Promise<void>
  subscribeRealtime: (userId: string) => () => void
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  loading: false,

  fetchTodos: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    set({ todos: data ?? [], loading: false })
  },

  addTodo: async (userId, title, dueDate, opts) => {
    const { data } = await supabase
      .from('todos')
      .insert({
        user_id: userId,
        title,
        due_date: dueDate ?? null,
        priority: opts?.priority ?? null,
        repeat: opts?.repeat ?? null,
        category: opts?.category ?? null,
        cost: opts?.cost ?? null,
      })
      .select()
      .single()
    if (data) {
      set((state) => ({ todos: [data, ...state.todos] }))
    }
  },

  toggleTodo: async (id, completed) => {
    const { data } = await supabase
      .from('todos')
      .update({ completed })
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set((state) => ({
        todos: state.todos.map((t) => (t.id === id ? data : t)),
      }))
    }
  },

  updateTodo: async (id, patch) => {
    const { data } = await supabase
      .from('todos')
      .update(patch)
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set((state) => ({
        todos: state.todos.map((t) => (t.id === id ? data : t)),
      }))
    }
  },

  deleteTodo: async (id) => {
    await supabase.from('todos').delete().eq('id', id)
    set((state) => ({ todos: state.todos.filter((t) => t.id !== id) }))
  },

  subscribeRealtime: (userId) => {
    const channel = supabase
      .channel('todos')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'todos', filter: `user_id=eq.${userId}` },
        () => {
          get().fetchTodos(userId)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },
}))
