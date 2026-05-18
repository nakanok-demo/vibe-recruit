import { Mail, Phone, GraduationCap } from 'lucide-react'

const PRIORITY_STYLES = {
  A: 'bg-green-100 text-green-700',
  B: 'bg-yellow-100 text-yellow-700',
  C: 'bg-red-100 text-red-700',
}

export default function StudentCard({ student, onClick }) {
  const { name, university, faculty, email, phone, priority, tags = [] } = student

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-indigo-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-800">{name}</span>
            {priority && (
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${PRIORITY_STYLES[priority] ?? 'bg-gray-100 text-gray-600'}`}>
                {priority}
              </span>
            )}
          </div>
          {(university || faculty) && (
            <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
              <GraduationCap size={14} />
              <span>{[university, faculty].filter(Boolean).join(' ')}</span>
            </div>
          )}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="text-right text-xs text-gray-400 space-y-1 shrink-0">
          {email && (
            <div className="flex items-center gap-1 justify-end">
              <Mail size={12} />
              <span className="truncate max-w-[140px]">{email}</span>
            </div>
          )}
          {phone && (
            <div className="flex items-center gap-1 justify-end">
              <Phone size={12} />
              <span>{phone}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
