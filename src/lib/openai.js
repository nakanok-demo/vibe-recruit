const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY

export const hasOpenAI = () => Boolean(OPENAI_API_KEY)

async function callOpenAI(messages, { temperature = 0.7, maxTokens = 1000 } = {}) {
  if (!OPENAI_API_KEY) throw new Error('OpenAI API key not configured')

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  })

  if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`)
  const data = await res.json()
  return data.choices[0].message.content
}

export async function analyzeTranscript(transcript) {
  if (!hasOpenAI()) {
    return {
      studentType: 'A',
      analysis: '【デモモード】AIキーが未設定のためサンプル分析です。積極的な発言が多く、企業への関心が高い学生と推定されます。',
      nextAction: '次回面談のセッティングと詳細なキャリア相談を推奨します。',
    }
  }

  const content = await callOpenAI([
    {
      role: 'system',
      content: `あなたは採用支援AIです。面接・面談の音声書き起こしを分析し、以下のJSON形式で回答してください：
{"studentType":"A|B|C","analysis":"学生の特徴分析","nextAction":"推奨する次のアクション"}
studentTypeはA(優先度高)、B(要フォロー)、C(様子見)で評価してください。`,
    },
    { role: 'user', content: `面談書き起こし:\n${transcript}` },
  ])

  try {
    return JSON.parse(content)
  } catch {
    return { studentType: 'B', analysis: content, nextAction: '詳細を確認してください。' }
  }
}

export async function generateMinutes(transcript) {
  if (!hasOpenAI()) {
    return `【デモモード】AIキーが未設定のため議事録サンプルです。\n\n面談日時: ${new Date().toLocaleDateString('ja-JP')}\n\n主な内容:\n・学生のキャリアビジョンについて議論\n・志望動機の確認\n・次回面談の日程調整\n\n次のステップ:\n・詳細な選考フローを案内する`
  }

  return callOpenAI([
    {
      role: 'system',
      content: '採用担当者向けに面談の議事録を作成してください。要点を箇条書きでまとめ、次のアクションも記載してください。',
    },
    { role: 'user', content: `面談書き起こし:\n${transcript}` },
  ])
}

export async function generateInvitationMessage(student, action, zoomUrl = '') {
  if (!hasOpenAI()) {
    const actionLabels = {
      interview: '面接',
      info_session: '会社説明会',
      followup: 'フォローアップ面談',
    }
    const label = actionLabels[action] || action
    return `${student.name}さん\n\nお世話になっております。\n\n${label}のご案内をさせていただきます。\n${zoomUrl ? `\nZoom URL: ${zoomUrl}` : ''}\n\nご都合の良い日時をお知らせください。\n\nよろしくお願いいたします。\n\n【デモモード: AIキー未設定】`
  }

  const actionLabels = {
    interview: '面接',
    info_session: '会社説明会',
    followup: 'フォローアップ面談',
  }

  return callOpenAI([
    {
      role: 'system',
      content: '採用担当者として学生への招待メッセージを作成してください。丁寧で親しみやすいトーンで。',
    },
    {
      role: 'user',
      content: `学生名: ${student.name}\nアクション: ${actionLabels[action] || action}\n${zoomUrl ? `Zoom URL: ${zoomUrl}` : ''}\n\n適切な招待メッセージを作成してください。`,
    },
  ])
}
