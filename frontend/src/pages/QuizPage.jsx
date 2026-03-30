import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizAPI, certificateAPI } from '../services/api';
import { labsAPI } from '../services/api';
import { CheckCircle2, XCircle, ArrowRight, Trophy, BookOpen, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QuizPage() {
  const { labId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [lab, setLab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    Promise.all([quizAPI.getByLab(labId), labsAPI.getById(labId)])
      .then(([qRes, lRes]) => { setQuiz(qRes.data); setLab(lRes.data); })
      .catch(() => toast.error('Failed to load quiz'))
      .finally(() => setLoading(false));
  }, [labId]);

  const handleSelect = (qIndex, optIndex) => {
    if (result) return;
    setAnswers((a) => ({ ...a, [qIndex]: optIndex }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < quiz.questions.length)
      return toast.error('Please answer all questions');
    setSubmitting(true);
    try {
      const answerArr = quiz.questions.map((_, i) => answers[i]);
      const { data } = await quizAPI.submit(labId, answerArr);
      setResult(data);
      if (data.passed) {
        toast.success(`🎉 Passed with ${data.score}%!`);
        // Auto-issue certificate if score >= 60
        try {
          await certificateAPI.issue({ labId, labTitle: lab.title, department: lab.department, score: data.score });
        } catch {}
      } else {
        toast.error(`Score: ${data.score}% — Need 60% to pass`);
      }
    } catch {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => { setAnswers({}); setResult(null); setCurrent(0); };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!quiz) return null;

  const q = quiz.questions[current];
  const total = quiz.questions.length;
  const answered = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button onClick={() => navigate(`/workspace/${labId}`)} className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-3 flex items-center gap-1">
            ← Back to Workspace
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pre-Lab Quiz</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{lab?.title}</p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>Question {current + 1} of {total}</span>
              <span>{answered}/{total} answered</span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${((current + 1) / total) * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Result Screen */}
        {result ? (
          <div className="space-y-4">
            {/* Score Card */}
            <div className={`rounded-2xl p-8 text-center ${result.passed ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${result.passed ? 'bg-green-100 dark:bg-green-900/40' : 'bg-red-100 dark:bg-red-900/40'}`}>
                {result.passed ? <Trophy className="w-8 h-8 text-green-600 dark:text-green-400" /> : <XCircle className="w-8 h-8 text-red-500" />}
              </div>
              <h2 className={`text-3xl font-bold mb-1 ${result.passed ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{result.score}%</h2>
              <p className="text-slate-600 dark:text-slate-300 font-medium">{result.passed ? '🎉 Quiz Passed! Certificate issued.' : 'Not passed. Score 60% or more to pass.'}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{result.correct}/{result.total} correct answers</p>
            </div>

            {/* Answer Review */}
            <div className="space-y-3">
              {result.results.map((r, i) => (
                <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                  <div className="flex items-start gap-2 mb-2">
                    {r.isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{r.question}</p>
                  </div>
                  {!r.isCorrect && (
                    <div className="ml-7 space-y-1">
                      <p className="text-xs text-red-500">Your answer: {quiz.questions[i]?.options[r.selected]}</p>
                      <p className="text-xs text-green-600 dark:text-green-400">Correct: {quiz.questions[i]?.options[r.correct]}</p>
                    </div>
                  )}
                  <p className="ml-7 text-xs text-slate-400 dark:text-slate-500 mt-1 italic">{r.explanation}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={handleReset} className="flex-1 flex items-center justify-center gap-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium">
                <RotateCcw className="w-4 h-4" /> Retry Quiz
              </button>
              <button onClick={() => navigate(`/workspace/${labId}`)} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl transition-colors font-medium">
                Go to Workspace <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Question Card */
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-8">
            <p className="text-lg font-semibold text-slate-900 dark:text-white mb-6">{q.question}</p>
            <div className="space-y-3 mb-8">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(current, i)}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
                    answers[current] === i
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-blue-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="inline-flex w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 items-center justify-center text-xs font-bold mr-3">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                disabled={current === 0}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:text-blue-600 transition-colors"
              >
                ← Previous
              </button>

              {current < total - 1 ? (
                <button
                  onClick={() => setCurrent((c) => c + 1)}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting || answered < total}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Quiz'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
