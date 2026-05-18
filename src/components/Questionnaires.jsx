import { useState, useEffect } from 'react'
import { Plus, Trash2, Eye, Link, ChevronDown, ChevronUp, Edit2, X } from 'lucide-react'
import { loadQuestionnaires, saveQuestionnaire, deleteQuestionnaire } from '../lib/storage'

const QUESTION_TYPES = [
  { value: 'text', label: 'テキスト' },
  { value: 'radio', label: '単一選択' },
  { value: 'checkbox', label: '複数選択' },
]

export default function Questionnaires() {
  const [questionnaires, setQuestionnaires] = useState([])
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const refresh = async () => setQuestionnaires(await loadQuestionnaires())

  useEffect(() => { refresh() }, [])

  const handleDelete = async (id) => {
    if (!confirm('削除しますか？')) return
    await deleteQuestionnaire(id)
    refresh()
  }

  const getShareUrl = (id) => `${window.location.origin}${window.location.pathname}?answer=${id}`

  const copyLink = (id) => {
    navigator.clipboard.writeText(getShareUrl(id))
    alert('リンクをコピーしました')
  }

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">アンケート管理</h2>
          <p className="text-sm text-gray-500">{questionnaires.length} 件</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true) }}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          <Plus size={16} />
          作成
        </button>
      </div>

      {questionnaires.length === 0 && !showForm ? (
        <div className="text-center py-16 text-gray-400">
          <p>アンケートがありません</p>
          <p className="text-sm mt-1">「作成」ボタンで新しいアンケートを作りましょう</p>
        </div>
      ) : (
        <div className="space-y-3">
          {questionnaires.map((qs) => (
            <QSCard
              key={qs.id}
              qs={qs}
              onEdit={() => { setEditing(qs); setShowForm(true) }}
              onDelete={() => handleDelete(qs.id)}
              onCopyLink={() => copyLink(qs.id)}
            />
          ))}
        </div>
      )}

      {showForm && (
        <QSForm
          initial={editing}
          onClose={() => { setShowForm(false); setEditing(null) }}
          onSave={async (qs) => {
            await saveQuestionnaire(qs)
            setShowForm(false)
            setEditing(null)
            refresh()
          }}
        />
      )}
    </div>
  )
}

function QSCard({ qs, onEdit, onDelete, onCopyLink }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => setOpen(!open)}>
        <div>
          <p className="font-medium text-gray-800">{qs.title}</p>
          <p className="text-xs text-gray-400 mt-0.5">{qs.questions?.length ?? 0} 問</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); onCopyLink() }} className="p-1.5 text-gray-400 hover:text-indigo-600" title="回答リンクをコピー">
            <Link size={15} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onEdit() }} className="p-1.5 text-gray-400 hover:text-gray-600">
            <Edit2 size={15} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete() }} className="p-1.5 text-red-400 hover:text-red-600">
            <Trash2 size={15} />
          </button>
          {open ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </div>
      {open && qs.questions?.length > 0 && (
        <div className="border-t border-gray-100 px-4 py-3 space-y-2">
          {qs.questions.map((q, i) => (
            <div key={q.id} className="text-sm">
              <span className="text-gray-500 mr-2">{i + 1}.</span>
              <span className="text-gray-700">{q.text}</span>
              <span className="ml-2 text-xs text-indigo-500">（{QUESTION_TYPES.find((t) => t.value === q.type)?.label}）</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function QSForm({ initial, onClose, onSave }) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [questions, setQuestions] = useState(initial?.questions ?? [])
  const [saving, setSaving] = useState(false)

  const addQuestion = () => {
    setQuestions((qs) => [...qs, { id: crypto.randomUUID(), text: '', type: 'text', options: [] }])
  }

  const removeQuestion = (id) => setQuestions((qs) => qs.filter((q) => q.id !== id))

  const updateQuestion = (id, key, val) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, [key]: val } : q)))

  const handleSave = async () => {
    if (!title.trim()) return
    setSaving(true)
    await onSave({
      id: initial?.id ?? crypto.randomUUID(),
      title: title.trim(),
      questions,
      responses: initial?.responses ?? [],
      created_at: initial?.created_at ?? new Date().toISOString(),
    })
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b sticky top-0 bg-white">
          <h3 className="font-semibold text-gray-800">{initial ? 'アンケートを編集' : 'アンケートを作成'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">タイトル *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="アンケートのタイトル"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-gray-500">質問</label>
              <button onClick={addQuestion} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800">
                <Plus size={14} /> 追加
              </button>
            </div>
            <div className="space-y-3">
              {questions.map((q, i) => (
                <div key={q.id} className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-gray-400 w-5">{i + 1}.</span>
                    <input
                      value={q.text}
                      onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                      placeholder="質問文"
                      className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    />
                    <select
                      value={q.type}
                      onChange={(e) => updateQuestion(q.id, 'type', e.target.value)}
                      className="border border-gray-200 rounded-lg px-2 py-1 text-sm"
                    >
                      {QUESTION_TYPES.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                    <button onClick={() => removeQuestion(q.id)} className="text-red-400 hover:text-red-600">
                      <X size={14} />
                    </button>
                  </div>
                  {(q.type === 'radio' || q.type === 'checkbox') && (
                    <OptionsEditor
                      options={q.options ?? []}
                      onChange={(opts) => updateQuestion(q.id, 'options', opts)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
              キャンセル
            </button>
            <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function OptionsEditor({ options, onChange }) {
  const [input, setInput] = useState('')
  const add = () => {
    const t = input.trim()
    if (t && !options.includes(t)) onChange([...options, t])
    setInput('')
  }
  return (
    <div className="mt-2 pl-5">
      <div className="flex gap-2 mb-1">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder="選択肢を入力してEnter"
          className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none"
        />
        <button type="button" onClick={add} className="px-2 py-1 bg-gray-200 rounded-lg text-xs hover:bg-gray-300">追加</button>
      </div>
      <div className="flex flex-wrap gap-1">
        {options.map((opt) => (
          <span key={opt} className="flex items-center gap-1 bg-white border border-gray-200 text-xs px-2 py-0.5 rounded-full">
            {opt}
            <button onClick={() => onChange(options.filter((o) => o !== opt))} className="text-gray-400 hover:text-red-500">×</button>
          </span>
        ))}
      </div>
    </div>
  )
}
