import { Users, Mic, FileText, Calendar } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', label: '学生管理', icon: Users },
  { id: 'recording', label: '録音・AI分析', icon: Mic },
  { id: 'questionnaires', label: 'アンケート', icon: FileText },
  { id: 'events', label: 'イベント', icon: Calendar },
]

export default function Sidebar({ currentPage, onNavigate }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white border-r border-gray-200 shrink-0">
        <div className="px-5 py-4 border-b border-gray-200">
          <h1 className="text-lg font-bold text-indigo-600">Vibe Recruit</h1>
          <p className="text-xs text-gray-500 mt-0.5">採用管理システム</p>
        </div>
        <nav className="flex-1 py-4 space-y-1 px-3">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentPage === id
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors ${
                currentPage === id ? 'text-indigo-600' : 'text-gray-500'
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}
