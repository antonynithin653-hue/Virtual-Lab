import { useState, useEffect } from 'react';
import { userAPI, labsAPI } from '../services/api';
import { Users, FlaskConical, Award, Target, Search, Shield, TrendingUp, Clock, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [labs, setLabs] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [perfSearch, setPerfSearch] = useState('');

  useEffect(() => {
    Promise.all([userAPI.getAdminStats(), userAPI.getAdminUsers(), labsAPI.getAll({}), userAPI.getStudentPerformance()])
      .then(([sRes, uRes, lRes, pRes]) => {
        setStats(sRes.data);
        setUsers(uRes.data);
        setLabs(lRes.data);
        setPerformance(pRes.data);
      })
      .catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPerf = performance.filter((p) =>
    p.name.toLowerCase().includes(perfSearch.toLowerCase()) ||
    p.department.toLowerCase().includes(perfSearch.toLowerCase())
  );

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Panel</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Manage users, labs, and monitor student performance</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 w-fit">
          {['overview', 'performance', 'users', 'labs'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                tab === t ? 'bg-violet-600 text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: Users, label: 'Total Users', value: stats?.totalUsers || 0, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' },
                { icon: FlaskConical, label: 'Total Students', value: stats?.totalStudents || 0, color: 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400' },
                { icon: Target, label: 'Avg Score', value: `${stats?.avgScore || 0}%`, color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' },
                { icon: Award, label: 'Certificates Issued', value: stats?.totalCerts || 0, color: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
                      <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${color}`}><Icon className="w-6 h-6" /></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Department breakdown */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Students by Department</h3>
              <div className="space-y-3">
                {Object.entries(
                  users.reduce((acc, u) => { acc[u.department] = (acc[u.department] || 0) + 1; return acc; }, {})
                ).sort((a, b) => b[1] - a[1]).map(([dept, count]) => (
                  <div key={dept} className="flex items-center gap-3">
                    <span className="text-sm text-slate-600 dark:text-slate-300 w-32 flex-shrink-0">{dept}</span>
                    <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${(count / users.length) * 100}%` }} />
                    </div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 w-8 text-right">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {tab === 'performance' && (
          <div className="space-y-6">
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-green-50 dark:bg-green-900/20 rounded-xl"><CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" /></div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Avg Completion Rate</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {performance.length ? Math.round(performance.reduce((s, p) => s + p.completionRate, 0) / performance.length) : 0}%
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-xl"><TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" /></div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Avg Score</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {performance.length ? Math.round(performance.reduce((s, p) => s + p.averageScore, 0) / performance.length) : 0}%
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-orange-50 dark:bg-orange-900/20 rounded-xl"><Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" /></div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total Time Spent</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {Math.round(performance.reduce((s, p) => s + p.totalTimeSpent, 0) / 60)}h
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Student performance table */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    value={perfSearch} onChange={(e) => setPerfSearch(e.target.value)}
                    placeholder="Search by name or department..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-700/50">
                      {['Student', 'Department', 'Completed', 'Completion Rate', 'Avg Score', 'Time Spent', 'Certificates'].map((h) => (
                        <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {filteredPerf.length === 0 ? (
                      <tr><td colSpan={7} className="px-6 py-10 text-center text-slate-400">No students found</td></tr>
                    ) : filteredPerf.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                              {p.name[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">{p.name}</p>
                              <p className="text-xs text-slate-400">{p.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full font-medium">{p.department}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{p.completedExperiments} / {p.totalExperiments}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
                              <div className="h-full bg-green-500 rounded-full" style={{ width: `${p.completionRate}%` }} />
                            </div>
                            <span className={`text-xs font-semibold ${p.completionRate >= 70 ? 'text-green-600 dark:text-green-400' : p.completionRate >= 40 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-500 dark:text-red-400'}`}>
                              {p.completionRate}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`font-semibold ${p.averageScore >= 75 ? 'text-green-600 dark:text-green-400' : p.averageScore >= 50 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-500 dark:text-red-400'}`}>
                            {p.averageScore}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{Math.round(p.totalTimeSpent / 60)}h {p.totalTimeSpent % 60}m</td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400 font-medium">
                            <Award className="w-3.5 h-3.5" />{p.certificates}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-700">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50">
                    {['Name', 'Email', 'Department', 'Role', 'Joined'].map((h) => (
                      <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {u.name[0].toUpperCase()}
                          </div>
                          <span className="font-medium text-slate-900 dark:text-white">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{u.email}</td>
                      <td className="px-6 py-4"><span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full font-medium">{u.department}</span></td>
                      <td className="px-6 py-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${u.role === 'admin' ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>{u.role}</span></td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Labs Tab */}
        {tab === 'labs' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50">
                    {['Title', 'Department', 'Difficulty', 'Duration', 'Tags'].map((h) => (
                      <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {labs.map((lab) => (
                    <tr key={lab._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{lab.title}</td>
                      <td className="px-6 py-4"><span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full font-medium">{lab.department}</span></td>
                      <td className="px-6 py-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${lab.difficulty === 'Beginner' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : lab.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>{lab.difficulty}</span></td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{lab.duration} min</td>
                      <td className="px-6 py-4"><div className="flex gap-1 flex-wrap">{lab.tags?.slice(0, 2).map((t) => <span key={t} className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">{t}</span>)}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
