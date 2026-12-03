import { Link } from 'react-router-dom'
import { categories } from '../data/dummyCategories'

const coverColors = [
  'bg-violet-900',
  'bg-emerald-900',
  'bg-amber-900',
  'bg-rose-900',
  'bg-indigo-900',
  'bg-cyan-900',
  'bg-purple-900',
  'bg-teal-900',
]

const BookCard = ({ book }) => {
  const category = categories.find((c) => c.id === book.categoryId)
  const categoryName = category ? category.name : 'Umum'
  const colorClass = coverColors[(book.id - 1) % coverColors.length] || coverColors[0]

  return (
    <Link to={`/buku/${book.id}`} className="group block">
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden group-hover:shadow-md group-hover:border-violet-200 transition-all duration-300 group-hover:-translate-y-1">
        <div className={`h-56 ${colorClass} p-5 flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.03] rounded-bl-[40px]" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-white/10" />
          <div>
            <span className="text-[10px] text-white/30 font-semibold uppercase tracking-[0.15em]">{categoryName}</span>
          </div>
          <div>
            <h3 className="text-white font-bold text-sm leading-snug line-clamp-2">{book.title}</h3>
            <p className="text-white/40 text-xs mt-1.5 italic">{book.author}</p>
          </div>
        </div>
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500 truncate">{categoryName}</span>
          {book.stock > 0 ? (
            <span className="text-[11px] text-emerald-600 font-semibold whitespace-nowrap bg-emerald-50 px-2 py-0.5 rounded-full">Tersedia</span>
          ) : (
            <span className="text-[11px] text-red-500 font-semibold whitespace-nowrap bg-red-50 px-2 py-0.5 rounded-full">Habis</span>
          )}
        </div>
      </div>
    </Link>
  )
}

export default BookCard
