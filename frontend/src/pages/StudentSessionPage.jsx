import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sessionAPI } from '../services/api';
import { FlaskConical, CheckCircle2, Award, Clock, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentSessionPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('lab'); // 'lab' | 'quiz' | 'result'
  const [code, setCode] = useState('');
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    sessionAPI.join(token)
      .then(({ data: d }) => {
        setData(d);
        setCode(d.session.lab.starterCode || '');
        setAnswers(new Array(d.quiz.questions.length).fill(null));
        if (d.submission?.status === 'lab_done') setStep('quiz');
        if (d.submission?.status === 'completed') setStep('result');
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Invalid session link'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleLabSubmit = async () => {
    if (!code.trim()) return toast.error('Please write your code first');
    setSubmitting(true);
    try {
      await sessionAPI.submitLab({ token, labCode: code });
      toast.success('Lab submitted! Now take the quiz.');
      setStep('quiz');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit lab');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuizSubmit = async () => {
    if (answers.includes(null)) return toast.error('Please answer all questions');
    setSubmitting(true);
    try {
      const { data: res } = await sessionAPI.submitQuiz({ token, answers });
      setResult(res);
      setStep('result');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const timeLeft = data ? Math.max(0, Math.floor((new Date(data.session.expiresAt) - Date.now()) / 60000)) : 0;

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!data) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-500">
      Invalid or expired session link.
    </div>
  );

  const { session, quiz } = data;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{session.title}</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{session.subject} · {session.lab.title}</p>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-orange-500 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded-lg">
              <Clock className="w-4 h-4" /> {timeLeft} min left
            </div>
          </div>

          {/* Steps */}
          <div className="flex items-center gap-2 mt-5">
            {[
              { key: 'lab', label: '1. Lab Exercise' },
              { key: 'quiz', label: '2. Quiz' },
              { key: 'result', label: '3. Certificate' },
            ].map((s, i) => (
              <div key={s.key} className="flex items-center gap-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  step === s.key ? 'bg-blue-600 text-white' :
                  (step === 'quiz' && i === 0) || step === 'result' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}>
                  {((step === 'quiz' && i === 0) || step === 'result') && i < 2 ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                  {s.label}
                </div>
                {i < 2 && <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />}
              </div>
            ))}
          </div>
        </div>

        {/* Lab Step */}
        {step === 'lab' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <FlaskConical className="w-5 h-5 text-blue-500" />
              <h2 className="font-bold text-slate-900 dark:text-white text-lg">{session.lab.title}</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm">{session.lab.description}</p>

            {session.lab.theory && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Theory</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{session.lab.theory}</p>
              </div>
            )}

            {session.lab.algorithm?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Algorithm Steps</p>
                <ol className="space-y-1">
                  {session.lab.algorithm.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="w-5 h-5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Your Code</p>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={14}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-900 text-green-400 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Write your code here..."
              />
            </div>

            <button onClick={handleLabSubmit} disabled={submitting} className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
              {submitting ? 'Submitting...' : <><CheckCircle2 className="w-4 h-4" /> Submit Lab & Proceed to Quiz</>}
            </button>
          </div>
        )}

        {/* Quiz Step */}
        {step === 'quiz' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 space-y-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg">Quiz — {session.subject}</h2>
            {quiz.questions.map((q, qi) => (
              <div key={q._id} className="space-y-3">
                <p className="font-medium text-slate-900 dark:text-white text-sm">{qi + 1}. {q.question}</p>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => setAnswers(a => { const n = [...a]; n[qi] = oi; return n; })}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                        answers[qi] === oi
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-medium'
                          : 'border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:border-blue-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="font-semibold mr-2">{String.fromCharCode(65 + oi)}.</span>{opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={handleQuizSubmit} disabled={submitting || answers.includes(null)} className="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors">
              {submitting ? 'Submitting...' : 'Submit Quiz'}
            </button>
          </div>
        )}

        {/* Result Step */}
        {step === 'result' && result && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 text-center space-y-6">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${result.passed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
              {result.passed ? <Award className="w-10 h-10 text-green-500" /> : <FlaskConical className="w-10 h-10 text-red-500" />}
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{result.score}%</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">{result.correct} / {result.total} correct</p>
              <p className={`text-lg font-semibold mt-2 ${result.passed ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                {result.passed ? '🎉 Congratulations! You Passed!' : '❌ Not Passed. Better luck next time!'}
              </p>
            </div>

            {result.certificate && (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-6">
                <Award className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="font-bold text-slate-900 dark:text-white">Certificate Issued!</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">ID: {result.certificate.certificateId}</p>
                <p className="text-xs text-slate-400 mt-1">{session.lab.title} · {session.lab.department}</p>
                <button onClick={() => navigate('/certificates')} className="mt-4 px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg text-sm transition-colors">
                  View Certificate
                </button>
              </div>
            )}

            {/* Quiz review */}
            <div className="text-left space-y-3 mt-4">
              <p className="font-semibold text-slate-900 dark:text-white text-sm">Review Answers</p>
              {result.results.map((r, i) => (
                <div key={i} className={`p-4 rounded-xl border text-sm ${r.isCorrect ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20' : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'}`}>
                  <p className="font-medium text-slate-900 dark:text-white mb-1">{i + 1}. {r.question}</p>
                  <p className={`text-xs ${r.isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                    {r.isCorrect ? '✓ Correct' : `✗ Wrong — Correct: Option ${String.fromCharCode(65 + r.correct)}`}
                  </p>
                  {r.explanation && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{r.explanation}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
