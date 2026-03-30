import { useNavigate } from 'react-router-dom';
import { Clock, BarChart2, ChevronRight, Zap } from 'lucide-react';

const difficultyColor = {
  Beginner: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Intermediate: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  Advanced: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const deptColor = {
  CSE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  ECE: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  'AI & DS': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  'Cyber Security': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  MECH: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  CIVIL: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  IT: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  BME: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  CHEM: 'bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400',
  EEE: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

export default function LabCard({ lab }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/workspace/${lab._id}`)}
      className="group bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex gap-2 flex-wrap">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${deptColor[lab.department]}`}>
            {lab.department}
          </span>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${difficultyColor[lab.difficulty]}`}>
            {lab.difficulty}
          </span>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
      </div>

      <h3 className="font-semibold text-slate-900 dark:text-white text-lg mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
        {lab.title}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{lab.description}</p>

      <div className="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {lab.duration} min</span>
        <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> {lab.tags?.[0]}</span>
      </div>
    </div>
  );
}
