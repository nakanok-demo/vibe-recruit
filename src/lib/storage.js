import { supabase } from './supabase'

// ─── Students ─────────────────────────────────────────────────────────────────

export async function loadStudents() {
  if (supabase) {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) return data ?? []
  }
  const raw = localStorage.getItem('vibe_students')
  return raw ? JSON.parse(raw) : getDefaultStudents()
}

export async function saveStudent(student) {
  if (supabase) {
    const { data, error } = await supabase
      .from('students')
      .upsert(student)
      .select()
      .single()
    if (!error) return data
  }
  const students = await loadStudents()
  const idx = students.findIndex((s) => s.id === student.id)
  if (idx >= 0) students[idx] = student
  else students.unshift(student)
  localStorage.setItem('vibe_students', JSON.stringify(students))
  return student
}

export async function deleteStudent(id) {
  if (supabase) {
    await supabase.from('students').delete().eq('id', id)
    return
  }
  const students = await loadStudents()
  localStorage.setItem('vibe_students', JSON.stringify(students.filter((s) => s.id !== id)))
}

// ─── Questionnaires ───────────────────────────────────────────────────────────

export async function loadQuestionnaires() {
  if (supabase) {
    const { data, error } = await supabase
      .from('questionnaires')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) return data ?? []
  }
  const raw = localStorage.getItem('vibe_questionnaires')
  return raw ? JSON.parse(raw) : []
}

export async function saveQuestionnaire(qs) {
  if (supabase) {
    const { data, error } = await supabase
      .from('questionnaires')
      .upsert(qs)
      .select()
      .single()
    if (!error) return data
  }
  const list = await loadQuestionnaires()
  const idx = list.findIndex((q) => q.id === qs.id)
  if (idx >= 0) list[idx] = qs
  else list.unshift(qs)
  localStorage.setItem('vibe_questionnaires', JSON.stringify(list))
  return qs
}

export async function deleteQuestionnaire(id) {
  if (supabase) {
    await supabase.from('questionnaires').delete().eq('id', id)
    return
  }
  const list = await loadQuestionnaires()
  localStorage.setItem('vibe_questionnaires', JSON.stringify(list.filter((q) => q.id !== id)))
}

// ─── Events ───────────────────────────────────────────────────────────────────

export async function loadEvents() {
  if (supabase) {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true })
    if (!error) return data ?? []
  }
  const raw = localStorage.getItem('vibe_events')
  return raw ? JSON.parse(raw) : []
}

export async function saveEvents(events) {
  if (supabase) {
    await supabase.from('events').upsert(events)
    return
  }
  localStorage.setItem('vibe_events', JSON.stringify(events))
}

// ─── Demo data ────────────────────────────────────────────────────────────────

function getDefaultStudents() {
  return [
    {
      id: 'demo-1',
      name: '田中 太郎',
      university: '東京大学',
      faculty: '工学部',
      email: 'tanaka@example.com',
      phone: '090-1234-5678',
      status: 'active',
      priority: 'A',
      tags: ['エンジニア志望', 'インターン経験あり'],
      notes: '',
      logs: [],
      created_at: new Date().toISOString(),
    },
    {
      id: 'demo-2',
      name: '佐藤 花子',
      university: '早稲田大学',
      faculty: '商学部',
      email: 'sato@example.com',
      phone: '090-2345-6789',
      status: 'active',
      priority: 'B',
      tags: ['営業志望'],
      notes: '',
      logs: [],
      created_at: new Date().toISOString(),
    },
  ]
}
