import { useState, useEffect } from 'react'
import { Plus, Trash2, X, Calendar, Link } from 'lucide-react'
import { loadEvents, saveEvents } from '../lib/storage'

const EVENT_TYPES = [
  { value: 'info_session', label: '会社説明会' },
  { value: 'interview', label: '面接' },
  { value: 'seminar', label: 'セミナー' },
  { value: 'other', label: 'その他' },
]

const TYPE_STYLES = {
  info_session: 'bg-blue-100 text-blue-700',
  interview: 'bg-green-100 text-green-700',
  seminar: 'bg-purple-100 text-purple-700',
  other: 'bg-gray-100 text-gray-700',
}

export default function Events() {
  const [events, setEvents] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', date: '', type: 'info_session', zoomUrl: '', description: '' })
  const [saving, setSaving] = useState(false)

  const refresh = async () => setEvents(await loadEvents())

  useEffect(() => { refresh() }, [])

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const handleAdd = async () => {
    if (!form.title.trim() || !form.date) return
    setSaving(true)
    const updated = [{ ...form, id: crypto.randomUUID() }, ...events]
    await saveEvents(updated)
    setSaving(false)
    setShowForm(false)
    setForm({ title: '', date: '', type: 'info_session', zoomUrl: '', description: '' })
    refresh()
  }

  const handleDelete = async (id) => {
    if (!confirm('削除しますか？')) return
    const updated = events.filter((e) => e.id !== id)
    await saveEvents(updated)
    refresh()
  }

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">イベント管理</h2>
          <p className="text-sm text-gray-500">{events.length} 件</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          <Plus size={16} />
          追加
        </button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Calendar size={48} className="mx-auto mb-3 opacity-30" />
          <p>イベントがありません</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-800">{ev.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_STYLES[ev.type] ?? TYPE_STYLES.other}`}>
                      {EVENT_TYPES.find((t) => t.value === ev.type)?.label ?? ev.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Calendar size={14} />
                    <span>{new Date(ev.date).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  {ev.zoomUrl && (
                    <a
                      href={ev.zoomUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 mt-1"
                    >
                      <Link size={12} />
                      Zoom リンク
                    </a>
                  )}
                  {ev.description && (
                    <p className="text-sm text-gray-500 mt-2">{ev.description}</p>
                  )}
                </div>
                <button onClick={() => handleDelete(ev.id)} className="p-2 text-red-400 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <h3 className="font-semibold text-gray-800">イベントを追加</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-5 space-y-4">
              <Field label="タイトル *">
                <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="〇〇会社 説明会" className="input" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="日付 *">
                  <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} className="input" />
                </Field>
                <Field label="種別">
                  <select value={form.type} onChange={(e) => set('type', e.target.value)} className="input">
                    {EVENT_TYPES.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Zoom URL（任意）">
                <input value={form.zoomUrl} onChange={(e) => set('zoomUrl', e.target.value)} placeholder="https://zoom.us/j/..." className="input" />
              </Field>
              <Field label="説明">
                <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} placeholder="イベントの詳細..." className="input resize-none" />
              </Field>
              <div className="flex gap-3">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                  キャンセル
                </button>
                <button onClick={handleAdd} disabled={saving} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
                  {saving ? '保存中...' : '追加する'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  )
}
