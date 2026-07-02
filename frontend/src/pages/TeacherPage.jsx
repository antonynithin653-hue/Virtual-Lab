import { useState, useEffect } from 'react';
import { sessionAPI, labsAPI } from '../services/api';
import { Link2, Copy, Trash2, Users, FlaskConical, Plus, X, CheckCircle2, Clock, Award, Share2, BarChart3, TrendingUp, TrendingDown, Target, Download, Video } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import toast from 'react-hot-toast';
import TeacherMonitor from '../components/TeacherMonitor';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function TeacherPage() {
  const [sessions, setSessions] = useState([]);
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [results, setResults] = useState(null);
  const [showMonitor, setShowMonitor] = useState(false);
  const [form, setForm] = useState({ title: '', subject: '', labId: '', durationHours: 2, passingScore: 60 });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    Promise.all([sessionAPI.getAll(), labsAPI.getAll({})])
      .then(([sRes, lRes]) => { setSessions(sRes.data); setLabs(lRes.data); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.subject || !form.labId) return toast.error('All fields required');
    setCreating(true);
    try {
      const { data } = await sessionAPI.create(form);
      // Store joinLink in session object
      const sessionWithLink = { ...data.session, joinLink: data.joinLink };
      setSessions((s) => [sessionWithLink, ...s]);
      toast.success('Session created!');
      setShowCreate(false);
      setForm({ title: '', subject: '', labId: '', durationHours: 2, passingScore: 60 });
      navigator.clipboard.writeText(data.joinLink);
      toast.success('Join link copied to clipboard!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create session');
    } finally {
      setCreating(false);
    }
  };

  const getPublicLink = (session) => {
    // Use stored joinLink if it's a proper https URL (ngrok), else fallback to current origin
    if (session.joinLink && session.joinLink.startsWith('https://')) {
      return session.joinLink;
    }
    return `${window.location.origin}/session/join/${session.token}`;
  };

  const copyLink = (session) => {
    navigator.clipboard.writeText(getPublicLink(session));
    toast.success('Link copied!');
  };

  const shareWhatsApp = (session) => {
    const previewLink = `${process.env.VITE_API_URL || 'https://diana-twinborn-ngoc.ngrok-free.dev'}/api/sessions/preview/${session.token}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(previewLink)}`, '_blank');
  };

  const shareGmail = (session) => {
    const link = getPublicLink(session);
    const subject = encodeURIComponent(`Virtual Lab Session: ${session.title}`);
    const body = encodeURIComponent(`Join the Virtual Lab session: ${session.title}\n\n${link}`);
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this session?')) return;
    await sessionAPI.delete(id);
    setSessions((s) => s.filter((x) => x._id !== id));
    toast.success('Session deleted');
  };

  const viewResults = async (session) => {
    setSelectedSession(session);
    try {
      const { data } = await sessionAPI.getResults(session._id);
      setResults(data);
    } catch {
      toast.error('Failed to load results');
    }
  };

  // Auto-refresh results every 10 seconds
  useEffect(() => {
    if (!selectedSession) return;
    const interval = setInterval(async () => {
      try {
        const { data } = await sessionAPI.getResults(selectedSession._id);
        setResults(data);
      } catch {}
    }, 10000);
    return () => clearInterval(interval);
  }, [selectedSession]);

  const isExpired = (expiresAt) => new Date() > new Date(expiresAt);

  const downloadAnalytics = (results) => {
    const subs = results.submissions || [];
    const completed = subs.filter(s => s.status === 'completed');
    const passed = completed.filter(s => s.quizScore >= (results.passingScore || 60));
    const scores = completed.map(s => s.quizScore);
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const passRate = subs.length ? Math.round((passed.length / subs.length) * 100) : 0;

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 620 + subs.length * 36;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header bar
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, '#2563eb');
    grad.addColorStop(1, '#7c3aed');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, 70);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Session Result Analytics — VirtualLab AU', 30, 30);
    ctx.font = '14px Arial';
    ctx.fillStyle = '#bfdbfe';
    ctx.fillText(`${results.title}  ·  ${results.subject}  ·  ${results.lab?.title || ''}`, 30, 55);

    // Summary cards
    const cards = [
      { label: 'Total Joined', value: subs.length, color: '#3b82f6' },
      { label: 'Completed', value: completed.length, color: '#22c55e' },
      { label: 'Passed', value: passed.length, color: '#f59e0b' },
      { label: 'Failed', value: completed.length - passed.length, color: '#ef4444' },
      { label: 'Avg Score', value: `${avgScore}%`, color: '#8b5cf6' },
      { label: 'Pass Rate', value: `${passRate}%`, color: '#06b6d4' },
    ];
    cards.forEach((c, i) => {
      const x = 30 + (i % 3) * 290;
      const y = 90 + Math.floor(i / 3) * 80;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(x, y, 270, 65, 10);
      ctx.fill();
      ctx.fillStyle = c.color;
      ctx.fillRect(x, y, 6, 65);
      ctx.fillStyle = '#64748b';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(c.label, x + 18, y + 22);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 26px Arial';
      ctx.fillText(c.value, x + 18, y + 52);
    });

    // Score distribution bar chart (manual)
    const buckets = ['0-20', '21-40', '41-60', '61-80', '81-100'];
    const bucketColors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];
    const bucketCounts = [0, 0, 0, 0, 0];
    scores.forEach(s => {
      if (s <= 20) bucketCounts[0]++;
      else if (s <= 40) bucketCounts[1]++;
      else if (s <= 60) bucketCounts[2]++;
      else if (s <= 80) bucketCounts[3]++;
      else bucketCounts[4]++;
    });
    const maxCount = Math.max(...bucketCounts, 1);
    const chartX = 30, chartY = 270, chartW = 400, chartH = 140;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(chartX, chartY, chartW, chartH + 50, 10);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Score Distribution', chartX + 12, chartY + 22);
    buckets.forEach((b, i) => {
      const bx = chartX + 20 + i * 74;
      const bh = (bucketCounts[i] / maxCount) * 100;
      ctx.fillStyle = bucketColors[i];
      ctx.beginPath();
      ctx.roundRect(bx, chartY + chartH - bh + 10, 50, bh, 4);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.font = '11px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(b, bx + 25, chartY + chartH + 25);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px Arial';
      ctx.fillText(bucketCounts[i], bx + 25, chartY + chartH - bh + 6);
    });

    // Pass/Fail summary box
    const pfX = 460, pfY = 270;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(pfX, pfY, 410, 190, 10);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Performance Summary', pfX + 12, pfY + 22);
    [['Highest Score', scores.length ? Math.max(...scores) + '%' : 'N/A', '#22c55e'],
     ['Average Score', avgScore + '%', '#3b82f6'],
     ['Lowest Score', scores.length ? Math.min(...scores) + '%' : 'N/A', '#ef4444'],
     ['Pass Rate', passRate + '%', '#f59e0b'],
    ].forEach(([label, val, color], i) => {
      const ry = pfY + 45 + i * 36;
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.roundRect(pfX + 12, ry, 386, 28, 6);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillRect(pfX + 12, ry, 4, 28);
      ctx.fillStyle = '#475569';
      ctx.font = '13px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(label, pfX + 24, ry + 18);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(val, pfX + 390, ry + 18);
    });

    // Student table
    const tableY = 490;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, tableY, canvas.width, 36);
    ['#', 'Student Name', 'Email', 'Status', 'Score', 'Result', 'Certificate'].forEach((h, i) => {
      const cols = [30, 70, 260, 450, 560, 630, 720];
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(h, cols[i], tableY + 22);
    });
    subs.forEach((s, i) => {
      const ry = tableY + 36 + i * 36;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#f8fafc';
      ctx.fillRect(0, ry, canvas.width, 36);
      const cols = [30, 70, 260, 450, 560, 630, 720];
      const vals = [
        i + 1,
        s.studentName,
        s.studentEmail,
        s.status.replace('_', ' '),
        s.status === 'completed' ? s.quizScore + '%' : '—',
        s.status === 'completed' ? (s.quizScore >= (results.passingScore || 60) ? 'Pass' : 'Fail') : '—',
        s.certificateId || '—',
      ];
      vals.forEach((v, j) => {
        ctx.fillStyle = j === 5 && v === 'Pass' ? '#16a34a' : j === 5 && v === 'Fail' ? '#dc2626' : '#334155';
        ctx.font = j === 5 ? 'bold 12px Arial' : '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(String(v).substring(0, 28), cols[j], ry + 22);
      });
    });

    // Footer
    const footerY = canvas.height - 30;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`Generated on ${new Date().toLocaleString('en-IN')} · VirtualLab AU — Anna University`, canvas.width / 2, footerY);

    const link = document.createElement('a');
    link.download = `session-analytics-${results.title.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('Analytics downloaded!');
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (selectedSession && results) {
    const subs = results.submissions || [];
    const completed = subs.filter(s => s.status === 'completed');
    const passed = completed.filter(s => s.quizScore >= (results.passingScore || 60));
    const failed = completed.filter(s => s.quizScore < (results.passingScore || 60));
    const scores = completed.map(s => s.quizScore);
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const highestScore = scores.length ? Math.max(...scores) : 0;
    const lowestScore = scores.length ? Math.min(...scores) : 0;

    // Score distribution buckets: 0-20, 21-40, 41-60, 61-80, 81-100
    const buckets = ['0-20', '21-40', '41-60', '61-80', '81-100'];
    const bucketCounts = [0, 0, 0, 0, 0];
    scores.forEach(s => {
      if (s <= 20) bucketCounts[0]++;
      else if (s <= 40) bucketCounts[1]++;
      else if (s <= 60) bucketCounts[2]++;
      else if (s <= 80) bucketCounts[3]++;
      else bucketCounts[4]++;
    });

    const barData = {
      labels: buckets,
      datasets: [{ label: 'Students', data: bucketCounts, backgroundColor: ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6'], borderRadius: 6 }],
    };
    const doughnutData = {
      labels: ['Passed', 'Failed', 'Not Completed'],
      datasets: [{ data: [passed.length, failed.length, subs.length - completed.length], backgroundColor: ['#22c55e', '#ef4444', '#94a3b8'], borderWidth: 0 }],
    };
    const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <button onClick={() => { setSelectedSession(null); setResults(null); }} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6">
            ← Back to Sessions
          </button>
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{results.title}</h1>
              <p className="text-slate-500 dark:text-slate-400">{results.subject} · {results.lab?.title}</p>
            </div>
          {subs.length > 0 && subs.every(s => s.status === 'completed') && (
              <button
                onClick={() => downloadAnalytics(results)}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" /> Download Report
              </button>
            )}
            {subs.length > 0 && !subs.every(s => s.status === 'completed') && (
              <div className="text-xs text-slate-400 dark:text-slate-500 text-right">
                <p>{subs.filter(s => s.status !== 'completed').length} student(s) yet to complete</p>
                <p className="text-slate-300 dark:text-slate-600">Download available when all complete</p>
              </div>
            )}
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Joined', value: subs.length, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
              { label: 'Completed', value: completed.length, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
              { label: 'Passed', value: passed.length, icon: Award, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
              { label: 'Avg Score', value: `${avgScore}%`, icon: Target, color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-900/20' },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
              </div>
            ))}
          </div>

          {/* Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Score Distribution Bar */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-slate-900 dark:text-white">Score Distribution</h3>
              </div>
              <div className="h-48">
                {scores.length > 0 ? (
                  <Bar data={barData} options={{ ...chartOpts, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: 'rgba(148,163,184,0.1)' } }, x: { grid: { display: false } } } }} />
                ) : <p className="text-slate-400 text-sm text-center pt-16">No completed submissions yet</p>}
              </div>
            </div>

            {/* Pass/Fail Doughnut */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col items-center justify-center">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4 self-start">Pass / Fail</h3>
              <div className="h-36 w-36 relative">
                <Doughnut data={doughnutData} options={{ ...chartOpts, cutout: '68%' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-slate-900 dark:text-white">
                    {subs.length ? Math.round((passed.length / subs.length) * 100) : 0}%
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5 mt-4 text-xs text-slate-500 dark:text-slate-400 self-start w-full">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" /> Passed: {passed.length}</span>
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Failed: {failed.length}</span>
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" /> Not completed: {subs.length - completed.length}</span>
              </div>
            </div>
          </div>

          {/* Score Summary Row */}
          {scores.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-green-500" />
                <div><p className="text-xl font-bold text-slate-900 dark:text-white">{highestScore}%</p><p className="text-xs text-slate-400">Highest Score</p></div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                <Target className="w-8 h-8 text-blue-500" />
                <div><p className="text-xl font-bold text-slate-900 dark:text-white">{avgScore}%</p><p className="text-xs text-slate-400">Average Score</p></div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                <TrendingDown className="w-8 h-8 text-red-500" />
                <div><p className="text-xl font-bold text-slate-900 dark:text-white">{lowestScore}%</p><p className="text-xs text-slate-400">Lowest Score</p></div>
              </div>
            </div>
          )}

          {/* Student Table */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white">Student Results</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50">
                    {['Student', 'Status', 'Score', 'Result', 'Violations', 'Submitted At', 'Certificate'].map((h) => (
                      <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {subs.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-400">No students have joined yet</td></tr>
                  ) : subs.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900 dark:text-white">{s.studentName}</p>
                        <p className="text-xs text-slate-400">{s.studentEmail}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          s.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                          s.status === 'lab_done' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                          'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        }`}>{s.status.replace('_', ' ')}</span>
                      </td>
                      <td className="px-6 py-4">
                        {s.status === 'completed' ? (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${s.quizScore >= (results.passingScore || 60) ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${s.quizScore}%` }} />
                            </div>
                            <span className={`font-bold ${s.quizScore >= (results.passingScore || 60) ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>{s.quizScore}%</span>
                          </div>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-6 py-4">
                        {s.status === 'completed' ? (
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            s.quizScore >= (results.passingScore || 60) ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                          }`}>{s.quizScore >= (results.passingScore || 60) ? '✓ Pass' : '✗ Fail'}</span>
                        ) : <span className="text-slate-400 text-xs">—</span>}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-bold ${s.violations > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                          {s.violations > 0 ? `⚠️ ${s.violations}` : '—'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs">
                        {s.quizSubmittedAt ? new Date(s.quizSubmittedAt).toLocaleString('en-IN') : '—'}
                      </td>
                      <td className="px-6 py-4">
                        {s.certificateId ? <span className="text-xs text-yellow-600 dark:text-yellow-400 font-medium flex items-center gap-1"><Award className="w-3.5 h-3.5" />{s.certificateId}</span> : <span className="text-slate-400 text-xs">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Test Sessions</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Create lab sessions and share links with students</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-sm">
            <Plus className="w-4 h-4" /> New Session
          </button>
        </div>

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 relative">
              <button onClick={() => setShowCreate(false)} className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Create Test Session</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                {[
                  { label: 'Session Title', name: 'title', placeholder: 'e.g. Mid Semester Lab Test' },
                  { label: 'Subject', name: 'subject', placeholder: 'e.g. Data Structures Lab' },
                ].map(({ label, name, placeholder }) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{label}</label>
                    <input
                      value={form[name]} onChange={(e) => setForm(f => ({ ...f, [name]: e.target.value }))}
                      placeholder={placeholder}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Lab Experiment</label>
                  <select
                    value={form.labId} onChange={(e) => setForm(f => ({ ...f, labId: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">-- Select a lab --</option>
                    {labs.map((l) => <option key={l._id} value={l._id}>{l.title} ({l.department})</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Duration (hours)</label>
                    <input type="number" min={1} max={8} value={form.durationHours} onChange={(e) => setForm(f => ({ ...f, durationHours: +e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Passing Score (%)</label>
                    <input type="number" min={1} max={100} value={form.passingScore} onChange={(e) => setForm(f => ({ ...f, passingScore: +e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                  </div>
                </div>
                <button type="submit" disabled={creating} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-lg transition-colors mt-2">
                  {creating ? 'Creating...' : 'Create & Copy Link'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Sessions List */}
        {sessions.length === 0 ? (
          <div className="text-center py-20 text-slate-400 dark:text-slate-500">
            <FlaskConical className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">No sessions yet</p>
            <p className="text-sm">Create a session and share the link with your students</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((s) => {
              const expired = isExpired(s.expiresAt);
              const link = getPublicLink(s);
              return (
                <div key={s._id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">{s.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${expired ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'}`}>
                          {expired ? 'Expired' : 'Active'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{s.subject} · {s.lab?.title}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{s.submissions?.length || 0} joined</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Expires {new Date(s.expiresAt).toLocaleString('en-IN')}</span>
                        <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" />Pass: {s.passingScore}%</span>
                      </div>
                      {/* Join link */}
                      <div className="mt-3 flex items-center gap-2 bg-slate-50 dark:bg-slate-700 rounded-lg px-3 py-2">
                        <Link2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <a href={link} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline truncate flex-1">{link}</a>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button onClick={() => copyLink(s)} className="flex items-center gap-1.5 text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors font-medium">
                        <Copy className="w-3.5 h-3.5" /> Copy Link
                      </button>
                      <button onClick={() => shareWhatsApp(s)} className="flex items-center gap-1.5 text-xs bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-3 py-1.5 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors font-medium">
                        <Share2 className="w-3.5 h-3.5" /> WhatsApp
                      </button>
                      <button onClick={() => shareGmail(s)} className="flex items-center gap-1.5 text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors font-medium">
                        <Share2 className="w-3.5 h-3.5" /> Gmail
                      </button>
                      <button onClick={() => viewResults(s)} className="flex items-center gap-1.5 text-xs bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 px-3 py-1.5 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/40 transition-colors font-medium">
                        <Users className="w-3.5 h-3.5" /> Results
                      </button>
                      {!expired && (
                        <button onClick={() => { setSelectedSession(s); setShowMonitor(true); }} className="flex items-center gap-1.5 text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors font-medium">
                          <Video className="w-3.5 h-3.5" /> Monitor
                        </button>
                      )}
                      <button onClick={() => handleDelete(s._id)} className="flex items-center gap-1.5 text-xs bg-slate-50 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-3 py-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors font-medium">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
    {showMonitor && selectedSession && (
      <TeacherMonitor
        sessionToken={selectedSession.token}
        onClose={() => { setShowMonitor(false); setSelectedSession(null); }}
      />
    )}
    </>
  );
}
