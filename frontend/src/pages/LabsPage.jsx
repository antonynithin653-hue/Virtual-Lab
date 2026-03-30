import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { labsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LabCard from '../components/LabCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';

const ALL_DEPARTMENTS = ['All', 'CSE', 'ECE', 'AI & DS', 'Cyber Security', 'MECH', 'CIVIL', 'IT', 'BME', 'CHEM', 'EEE'];
const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const SEMESTERS = [3, 4, 5, 6, 7, 8];

export default function LabsPage() {
  const { user } = useAuth();
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState(user?.department || 'All');
  const [diff, setDiff] = useState('All');
  const [semester, setSemester] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const deptParam = searchParams.get('department');
    if (deptParam) setDept(deptParam);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = {};
        const activeDept = showAll ? dept : (dept === 'All' ? user?.department : dept);
        if (activeDept && activeDept !== 'All') params.department = activeDept;
        if (diff !== 'All') params.difficulty = diff;
        if (semester) params.semester = semester;
        const { data } = await labsAPI.getAll(params);
        setLabs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [dept, diff, semester, showAll]);

  const filtered = labs.filter((l) =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.description.toLowerCase().includes(search.toLowerCase())
  );

  const activeDept = showAll ? dept : (dept === 'All' ? user?.department : dept);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">Lab Experiments</h1>
            <p className="text-slate-500 dark:text-slate-400">
              Showing labs for <span className="font-semibold text-blue-600 dark:text-blue-400">{activeDept}</span>
              {semester && <span className="ml-1">— <span className="font-semibold text-violet-600 dark:text-violet-400">Semester {semester}</span></span>}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 self-start">
            <button
              onClick={() => { setShowAll(false); setDept(user?.department || 'All'); }}
              className={`flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
                !showAll ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" /> My Department
            </button>
            <button
              onClick={() => { setShowAll(true); setDept('All'); }}
              className={`flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
                showAll ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" /> All Departments
            </button>
          </div>
        </div>

        {/* Semester Tabs */}
        <div className="mb-6">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Filter by Semester</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSemester(null)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                semester === null
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
              }`}
            >
              All Semesters
            </button>
            {SEMESTERS.map((s) => (
              <button
                key={s}
                onClick={() => setSemester(s)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  semester === s
                    ? 'bg-violet-600 text-white border-violet-600 shadow-md'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-violet-400'
                }`}
              >
                Sem {s}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 mb-8 flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search experiments..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showAll && (
              <>
                <span className="text-xs text-slate-400 font-medium">Dept:</span>
                {ALL_DEPARTMENTS.map((d) => (
                  <button
                    key={d} onClick={() => setDept(d)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                      dept === d ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >{d}</button>
                ))}
                <div className="w-px h-5 bg-slate-200 dark:bg-slate-600" />
              </>
            )}
            <span className="text-xs text-slate-400 font-medium">Difficulty:</span>
            {DIFFICULTIES.map((d) => (
              <button
                key={d} onClick={() => setDiff(d)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                  diff === d ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                }`}
              >{d}</button>
            ))}
          </div>
        </div>

        {!loading && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{filtered.length}</span> experiments
          </p>
        )}

        {loading ? (
          <LoadingSkeleton count={6} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400 dark:text-slate-500">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">No experiments found</p>
            <p className="text-sm">Try switching semester or adjusting filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((lab) => <LabCard key={lab._id} lab={lab} />)}
          </div>
        )}
      </div>
    </div>
  );
}
