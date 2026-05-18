import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Recording from './components/Recording'
import Questionnaires from './components/Questionnaires'
import Events from './components/Events'
import PublicForm from './components/PublicForm'

const PAGES = {
  dashboard: Dashboard,
  recording: Recording,
  questionnaires: Questionnaires,
  events: Events,
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [isPublicForm, setIsPublicForm] = useState(false)
  const [publicFormId, setPublicFormId] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const answer = params.get('answer')
    if (answer) {
      setIsPublicForm(true)
      setPublicFormId(answer)
    }
  }, [])

  if (isPublicForm) {
    return <PublicForm questionnaireId={publicFormId} />
  }

  const PageComponent = PAGES[page] ?? Dashboard

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar currentPage={page} onNavigate={setPage} />
      <main className="flex-1 overflow-auto">
        <PageComponent />
      </main>
    </div>
  )
}
