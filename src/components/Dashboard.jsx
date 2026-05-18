import { useState, useEffect } from 'react'
import { Plus, Search, Filter, ChevronDown } from 'lucide-react'
import { loadStudents, deleteStudent } from '../lib/storage'
import StudentCard from './StudentCard'
import StudentDetail from './StudentDetail'
import AddStudentModal from './AddStudentModal'

const PRIORITIES = ['全て', 'A', 'B', 'C']
const SORTS = [
  { label: '登録日（新しい順）', value: 'newest' },
  { label: '登録日（古い順）', value: 'oldest' },
  { label: '名前（昇順）', value: 'name_asc' },
]

export default function Dashboard() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('全て')
  const [sort, setSort] = useState('newest')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [showAdd, setShowAdd] = useState(false)

  const fetchStudents = async () => {
    const data = await loadStudents()
    setStudents(data)
  }

  useEffect(() => { fetchStudents() }, [])

  const filtered = students
    .filter((s) => {
      if (priority !== '全て' && s.priority !== priority) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          s.name?.toLowerCase().includes(q) ||
          s.university?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      if (sort === 'newest') return new Date(b.created_at) - new Date(a.created_at)
      if (sort === 'oldest') return new Date(a.created_at) - new Date(b.created_at)
      if (sort === 'name_asc') return (a.name ?? '').localeCompare(b.name ?? '', 'ja')
      return 0
    })

  const stats = {
    total: students.length,
    a: students.filter((s) => s.priority === 'A').length,
    b: students.filter((s) => s.priority === 'B').length,
    c: students.filter((s) => s.priority === 'C').length,
  }

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">学生管理</h2>
          <p className="text-sm text-gray-500">合計 {stats.total} 名</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus size={16} />
          学生を追加
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: '全学生', count: stats.total, color: 'bg-gray-100 text-gray-700' },
          { label: 'Aランク', count: stats.a, color: 'bg-green-100 text-green-700' },
          { label: 'Bランク', count: stats.b, color: 'bg-yellow-100 text-yellow-700' },
          { label: 'Cランク', count: stats.c, color: 'bg-red-100 text-red-700' },
        ].map(({ label, count, color }) => (
          <div key={label} className={`rounded-xl p-3 text-center ${color}`}>
            <div className="text-2xl font-bold">{count}</div>
            <div className="text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="名前・大学・メールで検索..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            {SORTS.map(({ label, value }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Student list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">学生が見つかりません</p>
          <p className="text-sm mt-1">条件を変更するか、学生を追加してください</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onClick={() => setSelectedStudent(student)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {selectedStudent && (
        <StudentDetail
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onUpdate={(updated) => {
            setSelectedStudent(updated)
            fetchStudents()
          }}
          onDelete={() => {
            setSelectedStudent(null)
            fetchStudents()
          }}
        />
      )}

      {showAdd && (
        <AddStudentModal
          onClose={() => setShowAdd(false)}
          onAdd={() => {
            setShowAdd(false)
            fetchStudents()
          }}
        />
      )}
    </div>
  )
}
