import { useState } from 'react'
import { X, Edit2, Trash2, Plus, Copy, Check, Loader } from 'lucide-react'
import { saveStudent, deleteStudent } from '../lib/storage'
import { analyzeTranscript, generateInvitationMessage, hasOpenAI } from '../lib/openai'
import { loadEvents } from '../lib/storage'

const PRIORITY_STYLES = {
  A: 'bg-green-100 text-green-700',
  B: 'bg-yellow-100 text-yellow-700',
  C: 'bg-red-100 text-red-700',
}

const LOG_TYPES = [
  { value: 'call', label: '電話' },
  { value: 'email', label: 'メール' },
  { value: 'meeting', label: '面談' },
  { value: 'interview', label: '面接' },
  { value: 'note', label: 'メモ' },
]

export default function StudentDetail({ student, onClose, onUpdate, onDelete }) {
  const [tab, setTab] = useState('profile')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(student)
  const [saving, setSaving] = useState(false)
  const [logText, setLogText] = useState('')
  const [logType, setLogType] = useState('meeting')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState(student.aiAnalysis ?? null)
  const [msgAction, setMsgAction] = useState('interview')
  const [msgLoading, setMsgLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)
  const [events, setEvents] = useState([])
  const [zoomUrl, setZoomUrl] = useState('')

  useState(() => {
    loadEvents().then((evs) => {
      setEvents(evs)
      const upcoming = evs[0]
      if (upcoming?.zoomUrl) setZoomUrl(upcoming.zoomUrl)
    })
  })

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const handleSave = async () => {
    setSaving(true)
    const updated = await saveStudent(form)
    setSaving(false)
    setEditing(false)
    onUpdate(updated ?? form)
  }

  const handleDelete = async () => {
    if (!confirm(`${student.name} を削除しますか？`)) return
    await deleteStudent(student.id)
    onDelete()
  }

  const addLog = async () => {
    if (!logText.trim()) return
    const log = {
      id: crypto.randomUUID(),
      type: logType,
      content: logText.trim(),
      date: new Date().toISOString(),
    }
    const updated = { ...form, logs: [log, ...(form.logs ?? [])] }
    setForm(updated)
    await saveStudent(updated)
    onUpdate(updated)
    setLogText('')
  }

  const runAI = async () => {
    const transcript = form.logs?.map((l) => l.content).join('\n') || '情報なし'
    setAiLoading(true)
    const result = await analyzeTranscript(transcript)
    setAiLoading(false)
    setAiResult(result)
    const updated = { ...form, aiAnalysis: result }
    setForm(updated)
    await saveStudent(updated)
    onUpdate(updated)
  }

  const generateMsg = async () => {
    setMsgLoading(true)
    const msg = await generateInvitationMessage(form, msgAction, zoomUrl)
    setMsgLoading(false)
    setMessage(msg)
  }

  const copyMsg = () => {
    navigator.clipboard.writeText(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div>
              {editing ? (
                <input
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  className="font-semibold text-gray-800 border-b border-indigo-400 outline-none"
                />
              ) : (
                <h3 className="font-semibold text-gray-800">{form.name}</h3>
              )}
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${PRIORITY_STYLES[form.priority] ?? 'bg-gray-100 text-gray-600'}`}>
                {form.priority}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            {editing ? (
              <button onClick={handleSave} disabled={saving} className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                {saving ? '保存中...' : '保存'}
              </button>
            ) : (
              <button onClick={() => setEditing(true)} className="p-2 text-gray-400 hover:text-gray-600">
                <Edit2 size={16} />
              </button>
            )}
            <button onClick={handleDelete} className="p-2 text-red-400 hover:text-red-600">
              <Trash2 size={16} />
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b px-5">
          {['profile', 'logs', 'ai', 'message'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                tab === t ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {{ profile: 'プロフィール', logs: '対応履歴', ai: 'AI分析', message: 'メッセージ' }[t]}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* Profile tab */}
          {tab === 'profile' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {editing ? (
                  <>
                    <EditField label="大学" value={form.university} onChange={(v) => set('university', v)} />
                    <EditField label="学部" value={form.faculty} onChange={(v) => set('faculty', v)} />
                    <EditField label="メール" value={form.email} onChange={(v) => set('email', v)} />
                    <EditField label="電話番号" value={form.phone} onChange={(v) => set('phone', v)} />
                  </>
                ) : (
                  <>
                    <InfoRow label="大学" value={form.university} />
                    <InfoRow label="学部" value={form.faculty} />
                    <InfoRow label="メール" value={form.email} />
                    <InfoRow label="電話番号" value={form.phone} />
                  </>
                )}
              </div>

              {editing && (
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">優先度</label>
                  <div className="flex gap-2">
                    {['A', 'B', 'C'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => set('priority', p)}
                        className={`flex-1 py-1.5 rounded-lg text-sm font-bold border ${
                          form.priority === p
                            ? p === 'A' ? 'bg-green-100 border-green-400 text-green-700'
                              : p === 'B' ? 'bg-yellow-100 border-yellow-400 text-yellow-700'
                              : 'bg-red-100 border-red-400 text-red-700'
                            : 'border-gray-200 text-gray-500'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs text-gray-500 mb-1 block">メモ</label>
                {editing ? (
                  <textarea
                    value={form.notes}
                    onChange={(e) => set('notes', e.target.value)}
                    rows={4}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                  />
                ) : (
                  <p className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-lg p-3">{form.notes || 'なし'}</p>
                )}
              </div>

              {form.tags?.length > 0 && (
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">タグ</label>
                  <div className="flex flex-wrap gap-1">
                    {form.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Logs tab */}
          {tab === 'logs' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <select
                  value={logType}
                  onChange={(e) => setLogType(e.target.value)}
                  className="border border-gray-200 rounded-lg px-2 py-2 text-sm"
                >
                  {LOG_TYPES.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <input
                  value={logText}
                  onChange={(e) => setLogText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') addLog() }}
                  placeholder="対応内容を入力..."
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <button onClick={addLog} className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  <Plus size={16} />
                </button>
              </div>

              {(form.logs ?? []).length === 0 ? (
                <p className="text-center text-gray-400 py-8 text-sm">対応履歴がありません</p>
              ) : (
                <div className="space-y-2">
                  {form.logs.map((log) => (
                    <div key={log.id} className="bg-gray-50 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                          {LOG_TYPES.find((t) => t.value === log.type)?.label ?? log.type}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(log.date).toLocaleDateString('ja-JP')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{log.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI tab */}
          {tab === 'ai' && (
            <div className="space-y-4">
              {!hasOpenAI() && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700">
                  OpenAI APIキーが未設定のため、デモモードで動作します。
                </div>
              )}
              <button
                onClick={runAI}
                disabled={aiLoading}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {aiLoading ? <><Loader size={16} className="animate-spin" /> 分析中...</> : 'AI分析を実行'}
              </button>

              {aiResult && (
                <div className="space-y-3">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold ${PRIORITY_STYLES[aiResult.studentType] ?? 'bg-gray-100'}`}>
                    AIランク: {aiResult.studentType}
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">分析結果</h4>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{aiResult.analysis}</p>
                  </div>
                  <div className="bg-indigo-50 rounded-xl p-4">
                    <h4 className="text-sm font-medium text-indigo-700 mb-2">推奨アクション</h4>
                    <p className="text-sm text-indigo-600">{aiResult.nextAction}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Message tab */}
          {tab === 'message' && (
            <div className="space-y-4">
              {!hasOpenAI() && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700">
                  デモモードで動作します。本番用メッセージはAPIキー設定後に生成できます。
                </div>
              )}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">アクション種別</label>
                <select
                  value={msgAction}
                  onChange={(e) => setMsgAction(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="interview">面接案内</option>
                  <option value="info_session">説明会案内</option>
                  <option value="followup">フォローアップ</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Zoom URL（任意）</label>
                <input
                  value={zoomUrl}
                  onChange={(e) => setZoomUrl(e.target.value)}
                  placeholder="https://zoom.us/j/..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <button
                onClick={generateMsg}
                disabled={msgLoading}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {msgLoading ? <><Loader size={16} className="animate-spin" /> 生成中...</> : 'メッセージを生成'}
              </button>

              {message && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-700">生成されたメッセージ</h4>
                    <button onClick={copyMsg} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800">
                      {copied ? <><Check size={14} /> コピー済み</> : <><Copy size={14} /> コピー</>}
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{message}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div>
      <label className="text-xs text-gray-500">{label}</label>
      <p className="text-sm text-gray-800 mt-0.5">{value || '—'}</p>
    </div>
  )
}

function EditField({ label, value, onChange }) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1 block">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
      />
    </div>
  )
}
