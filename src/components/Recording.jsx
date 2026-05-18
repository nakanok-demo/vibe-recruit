import { useState, useRef } from 'react'
import { Mic, MicOff, FileText, Loader, Copy, Check } from 'lucide-react'
import { analyzeTranscript, generateMinutes, hasOpenAI } from '../lib/openai'

export default function Recording() {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [minutes, setMinutes] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [generatingMinutes, setGeneratingMinutes] = useState(false)
  const [copied, setCopied] = useState(false)
  const recognitionRef = useRef(null)

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('このブラウザは音声認識をサポートしていません。Chromeをご利用ください。')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'ja-JP'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (e) => {
      let text = ''
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript
      }
      setTranscript(text)
    }

    recognition.onerror = (e) => {
      console.error('Speech recognition error:', e.error)
      setListening(false)
    }

    recognition.onend = () => setListening(false)

    recognition.start()
    recognitionRef.current = recognition
    setListening(true)
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  const runAnalysis = async () => {
    if (!transcript.trim()) return
    setAnalyzing(true)
    const result = await analyzeTranscript(transcript)
    setAiResult(result)
    setAnalyzing(false)
  }

  const runMinutes = async () => {
    if (!transcript.trim()) return
    setGeneratingMinutes(true)
    const result = await generateMinutes(transcript)
    setMinutes(result)
    setGeneratingMinutes(false)
  }

  const copyMinutes = () => {
    navigator.clipboard.writeText(minutes)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const PRIORITY_STYLES = {
    A: 'bg-green-100 text-green-700',
    B: 'bg-yellow-100 text-yellow-700',
    C: 'bg-red-100 text-red-700',
  }

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6 max-w-3xl mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-2">録音・AI分析</h2>
      <p className="text-sm text-gray-500 mb-6">面談・面接の音声を録音し、AIが分析します</p>

      {!hasOpenAI() && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-700 mb-4">
          OpenAI APIキーが未設定のため、デモモードで動作します。
        </div>
      )}

      {/* Recording control */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-4 text-center">
        <button
          onClick={listening ? stopListening : startListening}
          className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 transition-all ${
            listening
              ? 'bg-red-500 hover:bg-red-600 animate-pulse'
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {listening ? <MicOff size={32} className="text-white" /> : <Mic size={32} className="text-white" />}
        </button>
        <p className="text-sm font-medium text-gray-700">
          {listening ? '録音中... クリックで停止' : 'クリックして録音開始'}
        </p>
        <p className="text-xs text-gray-400 mt-1">日本語音声認識（Chrome推奨）</p>
      </div>

      {/* Transcript */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">書き起こし</h3>
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="音声が自動入力されます。手動で編集・入力することもできます。"
          rows={6}
          className="w-full text-sm text-gray-700 bg-gray-50 rounded-xl p-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button
          onClick={runAnalysis}
          disabled={analyzing || !transcript.trim()}
          className="py-3 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {analyzing ? <><Loader size={16} className="animate-spin" /> 分析中</> : 'AI分析'}
        </button>
        <button
          onClick={runMinutes}
          disabled={generatingMinutes || !transcript.trim()}
          className="py-3 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {generatingMinutes ? <><Loader size={16} className="animate-spin" /> 生成中</> : <><FileText size={16} /> 議事録生成</>}
        </button>
      </div>

      {/* AI analysis result */}
      {aiResult && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-4 space-y-3">
          <h3 className="text-sm font-medium text-gray-700">AI分析結果</h3>
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm ${PRIORITY_STYLES[aiResult.studentType] ?? 'bg-gray-100'}`}>
            ランク: {aiResult.studentType}
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-sm font-medium text-gray-700 mb-1">分析</p>
            <p className="text-sm text-gray-600">{aiResult.analysis}</p>
          </div>
          <div className="bg-indigo-50 rounded-xl p-3">
            <p className="text-sm font-medium text-indigo-700 mb-1">推奨アクション</p>
            <p className="text-sm text-indigo-600">{aiResult.nextAction}</p>
          </div>
        </div>
      )}

      {/* Minutes */}
      {minutes && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-700">議事録</h3>
            <button onClick={copyMinutes} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800">
              {copied ? <><Check size={14} /> コピー済み</> : <><Copy size={14} /> コピー</>}
            </button>
          </div>
          <p className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-xl p-3">{minutes}</p>
        </div>
      )}
    </div>
  )
}
