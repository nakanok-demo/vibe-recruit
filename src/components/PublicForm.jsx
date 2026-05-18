import { useState, useEffect } from 'react'
import { CheckCircle, Loader } from 'lucide-react'
import { loadQuestionnaires, saveQuestionnaire } from '../lib/storage'

export default function PublicForm({ questionnaireId }) {
  const [qs, setQs] = useState(null)
  const [answers, setAnswers] = useState({})
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    loadQuestionnaires().then((list) => {
      const found = list.find((q) => q.id === questionnaireId)
      if (found) setQs(found)
      else setNotFound(true)
    })
  }, [questionnaireId])

  const setAnswer = (qId, val) => setAnswers((a) => ({ ...a, [qId]: val }))

  const toggleCheckbox = (qId, opt) => {
    const current = answers[qId] ?? []
    setAnswers((a) => ({
      ...a,
      [qId]: current.includes(opt) ? current.filter((o) => o !== opt) : [...current, opt],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)

    const response = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      answers,
      submittedAt: new Date().toISOString(),
    }

    const updated = { ...qs, responses: [...(qs.responses ?? []), response] }
    await saveQuestionnaire(updated)
    setSubmitting(false)
    setSubmitted(true)
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-500">アンケートが見つかりません。</p>
        </div>
      </div>
    )
  }

  if (!qs) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader size={24} className="animate-spin text-indigo-600" />
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-sm">
          <CheckCircle size={56} className="mx-auto text-green-500 mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">回答を受け付けました</h2>
          <p className="text-gray-500 text-sm">ご回答ありがとうございました。</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-4">
          <h1 className="text-xl font-bold text-gray-800 mb-1">{qs.title}</h1>
          <p className="text-sm text-gray-400">すべての質問にお答えください</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">お名前 *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="山田 太郎"
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">メールアドレス</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.com"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          </div>

          {qs.questions?.map((q, i) => (
            <div key={q.id} className="bg-white rounded-2xl border border-gray-200 p-5">
              <p className="text-sm font-medium text-gray-800 mb-3">
                {i + 1}. {q.text}
              </p>
              {q.type === 'text' && (
                <textarea
                  value={answers[q.id] ?? ''}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                />
              )}
              {q.type === 'radio' && (
                <div className="space-y-2">
                  {q.options?.map((opt) => (
                    <label key={opt} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => setAnswer(q.id, opt)}
                        className="accent-indigo-600"
                      />
                      <span className="text-sm text-gray-700">{opt}</span>
                    </label>
                  ))}
                </div>
              )}
              {q.type === 'checkbox' && (
                <div className="space-y-2">
                  {q.options?.map((opt) => (
                    <label key={opt} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(answers[q.id] ?? []).includes(opt)}
                        onChange={() => toggleCheckbox(q.id, opt)}
                        className="accent-indigo-600"
                      />
                      <span className="text-sm text-gray-700">{opt}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? <><Loader size={16} className="animate-spin" /> 送信中...</> : '回答を送信する'}
          </button>
        </form>
      </div>
    </div>
  )
}
