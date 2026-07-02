import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { sessionAPI } from '../services/api';
import { FlaskConical, CheckCircle2, Award, Clock, ChevronRight, Camera, Mic, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const MAX_VIOLATIONS = 3;

export default function StudentSessionPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('lab');
  const [code, setCode] = useState('');
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [proctoringReady, setProctoringReady] = useState(false);
  const [violations, setViolations] = useState(0);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMsg, setWarningMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const violationsRef = useRef(0);
  const proctoringRef = useRef(false);
  const autoSubmittedRef = useRef(false);
  const socketRef = useRef(null);
  const peersRef = useRef({});

  // Load session
  useEffect(() => {
    sessionAPI.join(token)
      .then(({ data: d }) => {
        setData(d);
        setCode(localStorage.getItem(`vlab_code_${token}`) || d.session.lab.starterCode || '');
        setAnswers(new Array(d.quiz.questions.length).fill(null));
        if (d.submission?.status === 'lab_done') setStep('quiz');
        if (d.submission?.status === 'completed') setStep('result');
        const secs = Math.max(0, Math.floor((new Date(d.session.expiresAt) - Date.now()) / 1000));
        setTimeLeft(secs);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Invalid session link'))
      .finally(() => setLoading(false));
  }, [token]);

  // Countdown timer
  useEffect(() => {
    if (!proctoringReady || step === 'result') return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            toast.error('⏰ Time is up! Auto-submitting...');
            handleAutoSubmit();
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [proctoringReady, step]);

  // Auto-save code every 30 seconds
  useEffect(() => {
    if (!proctoringReady || step !== 'lab') return;
    const interval = setInterval(() => {
      localStorage.setItem(`vlab_code_${token}`, code);
    }, 30000);
    return () => clearInterval(interval);
  }, [proctoringReady, step, code, token]);

  // Sync violations to backend every time violations change
  useEffect(() => {
    if (violations === 0) return;
    violationsRef.current = violations;
    sessionAPI.updateViolations({ token, violations }).catch(() => {});
  }, [violations, token]);

  const stopProctoring = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    document.exitFullscreen?.().catch(() => {});
    proctoringRef.current = false;
  }, []);

  const handleAutoSubmit = useCallback(async () => {
    stopProctoring();
    try {
      if (step === 'lab') {
        await sessionAPI.submitLab({ token, labCode: code });
        const ans = answers.map(a => a ?? 0);
        const { data: res } = await sessionAPI.submitQuiz({ token, answers: ans });
        setResult(res);
      } else if (step === 'quiz') {
        const ans = answers.map(a => a ?? 0);
        const { data: res } = await sessionAPI.submitQuiz({ token, answers: ans });
        setResult(res);
      }
      setStep('result');
      localStorage.removeItem(`vlab_code_${token}`);
    } catch {}
  }, [step, code, answers, token, stopProctoring]);

  const addViolation = useCallback((msg) => {
    setViolations(v => {
      const next = v + 1;
      violationsRef.current = next;
      setWarningMsg(msg);
      setShowWarning(true);
      if (next >= MAX_VIOLATIONS && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        toast.error('🚫 Too many violations! Exam auto-submitted.');
        setTimeout(() => handleAutoSubmit(), 1500);
      }
      return next;
    });
  }, [handleAutoSubmit]);

  // Tab switch, blur, fullscreen, right-click, devtools detection
  useEffect(() => {
    if (!proctoringReady) return;
    proctoringRef.current = true;

    const handleVisibility = () => {
      if (document.hidden) addViolation('Tab switch detected!');
    };
    const handleBlur = () => addViolation('Window focus lost!');
    const handleFullscreenExit = () => {
      if (!document.fullscreenElement) {
        addViolation('Fullscreen exit detected!');
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    };
    const handleContextMenu = (e) => { e.preventDefault(); toast.error('Right-click is disabled during exam.'); };
    const handleKeyDown = (e) => {
      // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I','J','C'].includes(e.key)) || (e.ctrlKey && e.key === 'U')) {
        e.preventDefault();
        addViolation('DevTools shortcut detected!');
      }
    };

    // DevTools size detection
    const devtoolsInterval = setInterval(() => {
      if (window.outerWidth - window.innerWidth > 160 || window.outerHeight - window.innerHeight > 160) {
        addViolation('DevTools open detected!');
      }
    }, 3000);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('fullscreenchange', handleFullscreenExit);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenExit);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      clearInterval(devtoolsInterval);
    };
  }, [proctoringReady, addViolation]);

  // Attach stream to video element after proctoringReady
  useEffect(() => {
    if (!proctoringReady || !streamRef.current) return;
    const tryAttach = () => {
      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch(() => {});
      } else {
        setTimeout(tryAttach, 100);
      }
    };
    tryAttach();
  }, [proctoringReady]);

  // Stream frames to teacher via Socket.IO
  useEffect(() => {
    if (!proctoringReady || !streamRef.current || !data) return;
    const SOCKET_URL = window.location.origin.includes('localhost')
      ? 'http://localhost:5000'
      : window.location.origin;
    const socket = io(SOCKET_URL, { transports: ['websocket'], extraHeaders: { 'ngrok-skip-browser-warning': 'true' } });
    socketRef.current = socket;
    const studentId = user?._id || 'student-' + Date.now();
    const studentName = user?.name || 'Student';

    // Hidden video element to draw frames from
    const vid = document.createElement('video');
    vid.srcObject = streamRef.current;
    vid.muted = true;
    vid.playsInline = true;
    vid.play().catch(() => {});

    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    let intervalId = null;

    const startFrames = () => {
      if (intervalId) return;
      intervalId = setInterval(() => {
        if (vid.readyState >= 2) {
          ctx.drawImage(vid, 0, 0, 320, 240);
          const data = canvas.toDataURL('image/jpeg', 0.6);
          socket.emit('frame', { sessionToken: token, studentId, studentName, data });
        }
      }, 250); // 4 fps — reliable and low bandwidth
    };

    socket.on('connect', () => {
      socket.emit('student-join', { sessionToken: token, studentId, studentName });
    });

    socket.on('start-stream', () => startFrames());

    return () => {
      if (intervalId) clearInterval(intervalId);
      vid.srcObject = null;
      socket.disconnect();
    };
  }, [proctoringReady, data, token, user]);

  // Cleanup on unmount
  useEffect(() => () => stopProctoring(), [stopProctoring]);

  const startProctoring = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      setCamOn(true); setMicOn(true);
      setProctoringReady(true);
      proctoringRef.current = true;
      document.documentElement.requestFullscreen?.().catch(() => {});
      toast.success('Proctoring started. Do not leave this page.');
    } catch {
      toast.error('Camera & Mic access is required to start the exam.');
    }
  };

  const handleLabSubmit = async () => {
    if (!code.trim()) return toast.error('Please write your code first');
    setSubmitting(true);
    try {
      await sessionAPI.submitLab({ token, labCode: code });
      localStorage.removeItem(`vlab_code_${token}`);
      toast.success('Lab submitted! Now take the quiz.');
      setStep('quiz');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit lab');
    } finally { setSubmitting(false); }
  };

  const handleQuizSubmit = async () => {
    if (answers.includes(null)) return toast.error('Please answer all questions');
    setSubmitting(true);
    try {
      const { data: res } = await sessionAPI.submitQuiz({ token, answers });
      setResult(res);
      setStep('result');
      stopProctoring();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit quiz');
    } finally { setSubmitting(false); }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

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

  // Proctoring gate
  if (!proctoringReady) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-slate-800 rounded-2xl p-8 shadow-2xl border border-slate-700 text-center">
        <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Camera className="w-8 h-8 text-blue-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Proctored Exam</h2>
        <p className="text-slate-400 text-sm mb-6">
          This exam requires <span className="text-white font-medium">camera & microphone</span> access.
          Your session will be fully monitored.
        </p>
        <ul className="text-left text-sm text-slate-400 space-y-2 mb-8">
          {[
            'Camera & mic will be active throughout',
            'Do not switch tabs or windows',
            'Do not exit fullscreen',
            `Exam auto-submits after ${MAX_VIOLATIONS} violations`,
            'Right-click and DevTools are disabled',
            'Code is auto-saved every 30 seconds',
          ].map((r, i) => (
            <li key={i} className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
        <button onClick={startProctoring} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors">
          Allow Camera & Start Exam
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-3xl mx-auto">

        {/* Violation warning modal */}
        {showWarning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl border-2 border-red-500">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Violation Detected!</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-2">{warningMsg}</p>
              <p className="text-red-500 font-bold text-lg mb-1">Violations: {violations} / {MAX_VIOLATIONS}</p>
              <p className="text-xs text-slate-400 mb-4">Exam auto-submits at {MAX_VIOLATIONS} violations.</p>
              {violations < MAX_VIOLATIONS && (
                <button
                  onClick={() => { setShowWarning(false); document.documentElement.requestFullscreen?.().catch(() => {}); }}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
                >
                  I Understand — Return to Exam
                </button>
              )}
            </div>
          </div>
        )}

        {/* Camera preview + timer + violation badge */}
        <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
          {violations > 0 && (
            <div className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> {violations}/{MAX_VIOLATIONS} violations
            </div>
          )}
          <div className={`text-sm font-bold px-3 py-1.5 rounded-full ${timeLeft < 600 ? 'bg-red-600 text-white animate-pulse' : 'bg-orange-500 text-white'}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
          <div className="relative w-36 h-28 bg-slate-900 rounded-xl overflow-hidden border-2 border-blue-500 shadow-lg">
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-1 left-1 flex gap-1">
              <span className={`p-1 rounded-full ${camOn ? 'bg-green-500' : 'bg-red-500'}`}><Camera className="w-2.5 h-2.5 text-white" /></span>
              <span className={`p-1 rounded-full ${micOn ? 'bg-green-500' : 'bg-red-500'}`}><Mic className="w-2.5 h-2.5 text-white" /></span>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{session.title}</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{session.subject} · {session.lab.title}</p>
            </div>
          </div>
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
                  {session.lab.algorithm.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="w-5 h-5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                      {s}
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
                onPaste={(e) => { e.preventDefault(); toast.error('Paste is disabled during exam.'); }}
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
              {violationsRef.current > 0 && (
                <p className="text-xs text-red-400 mt-1">⚠️ {violationsRef.current} violation(s) recorded</p>
              )}
            </div>
            {result.certificate && (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-6">
                <Award className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="font-bold text-slate-900 dark:text-white">Certificate Issued!</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">ID: {result.certificate.certificateId}</p>
                <button onClick={() => navigate('/certificates')} className="mt-4 px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg text-sm transition-colors">
                  View Certificate
                </button>
              </div>
            )}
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
