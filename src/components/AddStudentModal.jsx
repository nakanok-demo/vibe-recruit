import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import { saveStudent } from '../lib/storage'

const INITIAL = {
  name: '',
  university: '',
  faculty: '',
  email: '',
  phone: '',
  priority: 'B',
  tags: [],
  notes: '',
  logs: [],
}

export default function AddStudentModal({ onClose, onAdd }) {
  const [form, setForm] = useState(INITIAL)
  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !form.tags.includes(t)) set('tags', [...form.tags, t])
    setTagInput('')
  }

  const removeTag = (tag) => set('tags', form.tags.filter((t) => t !== tag))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    await saveStudent({ ...form, id: crypto.randomUUID(), created_at: new Date().toISOString() })
    setSaving(false)
    onAdd()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h3 className="font-semibold text-gray-800">学生を追加</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <Field label="氏名 *">
            <input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="田中 太郎"
              className="input"
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="大学">
              <input value={form.university} onChange={(e) => set('university', e.target.value)} placeholder="東京大学" className="input" />
            </Field>
            <Field label="学部">
              <input value={form.faculty} onChange={(e) => set('faculty', e.target.value)} placeholder="工学部" className="input" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="メール">
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="example@mail.com" className="input" />
            </Field>
            <Field label="電話番号">
              <input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="090-0000-0000" className="input" />
            </Field>
          </div>

          <Field label="優先度">
            <div className="flex gap-2">
              {['A', 'B', 'C'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => set('priority', p)}
                  className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-colors ${
                    form.priority === p
                      ? p === 'A' ? 'bg-green-100 border-green-400 text-green-700'
                        : p === 'B' ? 'bg-yellow-100 border-yellow-400 text-yellow-700'
                        : 'bg-red-100 border-red-400 text-red-700'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </Field>

          <Field label="タグ">
            <div className="flex gap-2 mb-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                placeholder="タグを入力してEnter"
                className="input flex-1"
              />
              <button type="button" onClick={addTag} className="px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">
                <Plus size={16} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {form.tags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 bg-indigo-50 text-indigo-600 text-xs px-2 py-0.5 rounded-full">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-indigo-800">×</button>
                </span>
              ))}
            </div>
          </Field>

          <Field label="メモ">
            <textarea
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="備考・メモ"
              rows={3}
              className="input resize-none"
            />
          </Field>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
              キャンセル
            </button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
              {saving ? '保存中...' : '追加する'}
            </button>
          </div>
        </form>
      </div>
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
