import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { labsAPI, dashboardAPI } from '../services/api';
import { Play, RotateCcw, ChevronRight, BookOpen, Code2, Brain, Terminal, ArrowLeft, Lightbulb, Send, X, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'theory', label: 'Theory', icon: BookOpen },
  { id: 'algorithm', label: 'Algorithm', icon: ChevronRight },
  { id: 'code', label: 'Workspace', icon: Code2 },
];

export default function WorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lab, setLab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('theory');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [language, setLanguage] = useState('python');
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState([
    { role: 'assistant', text: "Hi! I'm your AI lab assistant. Ask me anything about this experiment." }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiTyping, setAiTyping] = useState(false);
  const textareaRef = useRef(null);
  const outputRef = useRef(null);

  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    labsAPI.getById(id)
      .then(({ data }) => { setLab(data); setCode(data.starterCode || ''); startTimeRef.current = Date.now(); })
      .catch(() => toast.error('Failed to load lab'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRun = async () => {
    if (!code.trim()) return toast.error('Write some code first!');
    setRunning(true);
    setOutput('⏳ Executing...');
    setActiveTab('code');
    try {
      const { data } = await labsAPI.runCode({ code, language });
      setOutput(`${data.output}\n\n⏱ Time: ${data.executionTime}  💾 Memory: ${data.memoryUsed}`);
      // Calculate real time spent in minutes since lab was opened
      const timeTaken = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
      // Score based on whether output matches expected or has no errors
      const hasError = data.output?.toLowerCase().includes('error') || data.output?.toLowerCase().includes('traceback');
      const score = hasError ? 40 : 85;
      await dashboardAPI.updateProgress({ experimentId: id, score, timeTaken });
      toast.success('Code executed successfully!');
    } catch {
      setOutput('❌ Execution failed. Check your code and try again.');
      toast.error('Execution failed');
    } finally {
      setRunning(false);
      setTimeout(() => outputRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const handleReset = () => { setCode(lab?.starterCode || ''); setOutput(''); toast('Code reset'); };

  const handleAiSend = async () => {
    if (!aiInput.trim()) return;
    const userMsg = aiInput.trim();
    setAiMessages((m) => [...m, { role: 'user', text: userMsg }]);
    setAiInput('');
    setAiTyping(true);
    try {
      const { data } = await labsAPI.aiChat({ message: userMsg, labTitle: lab?.title, labTheory: lab?.theory });
      setAiMessages((m) => [...m, { role: 'assistant', text: data.reply }]);
    } catch {
      setAiMessages((m) => [...m, { role: 'assistant', text: 'Sorry, AI service is unavailable right now.' }]);
    } finally {
      setAiTyping(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-center text-white">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-slate-400">Loading workspace...</p>
      </div>
    </div>
  );

  if (!lab) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
      <div className="text-center">
        <p className="text-xl mb-4">Lab not found</p>
        <button onClick={() => navigate('/labs')} className="text-blue-400 hover:underline">← Back to Labs</button>
      </div>
    </div>
  );

  return (
    <div className="h-screen bg-slate-900 text-white flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/labs')} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-semibold text-sm">{lab.title}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-slate-400">{lab.department}</span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">{lab.difficulty}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={language} onChange={(e) => setLanguage(e.target.value)}
            className="text-xs bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
            <option value="c">C</option>
          </select>
          <button
            onClick={() => navigate(`/quiz/${id}`)}
            className="flex items-center gap-1.5 text-xs bg-yellow-500 hover:bg-yellow-600 px-3 py-1.5 rounded-lg transition-colors text-white"
          >
            <ClipboardList className="w-3.5 h-3.5" /> Pre-Lab Quiz
          </button>
          <button
            onClick={() => setAiOpen((o) => !o)}
            className="flex items-center gap-1.5 text-xs bg-violet-600 hover:bg-violet-700 px-3 py-1.5 rounded-lg transition-colors"
          >
            <Brain className="w-3.5 h-3.5" /> AI Assistant
          </button>
          <button onClick={handleReset} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors" title="Reset code">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleRun} disabled={running}
            className="flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 disabled:opacity-60 px-4 py-1.5 rounded-lg font-medium transition-colors"
          >
            <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run Code'}
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel — Theory / Algorithm / Code Info */}
        <div className="w-80 flex-shrink-0 bg-slate-800 border-r border-slate-700 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-700">
            {TABS.map(({ id: tid, label, icon: Icon }) => (
              <button
                key={tid}
                onClick={() => setActiveTab(tid)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors ${
                  activeTab === tid
                    ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-700/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 text-sm">
            {activeTab === 'theory' && (
              <div>
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-400" /> Theory
                </h3>
                <p className="text-slate-300 leading-relaxed">{lab.theory}</p>
                {lab.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {lab.tags.map((t) => (
                      <span key={t} className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-md">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'algorithm' && (
              <div>
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <ChevronRight className="w-4 h-4 text-green-400" /> Algorithm Steps
                </h3>
                <ol className="space-y-3">
                  {lab.algorithm?.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-blue-600/30 text-blue-400 text-xs flex items-center justify-center flex-shrink-0 font-bold mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-slate-300">{step}</span>
                    </li>
                  ))}
                </ol>
                {lab.expectedOutput && (
                  <div className="mt-6 p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                    <p className="text-xs text-slate-400 mb-1 font-medium">Expected Output</p>
                    <code className="text-green-400 text-xs">{lab.expectedOutput}</code>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'code' && (
              <div>
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-400" /> Quick Tips
                </h3>
                <ul className="space-y-2 text-slate-300">
                  <li className="flex items-start gap-2"><span className="text-yellow-400 mt-0.5">•</span> Read the theory before coding</li>
                  <li className="flex items-start gap-2"><span className="text-yellow-400 mt-0.5">•</span> Follow the algorithm steps</li>
                  <li className="flex items-start gap-2"><span className="text-yellow-400 mt-0.5">•</span> Test with edge cases</li>
                  <li className="flex items-start gap-2"><span className="text-yellow-400 mt-0.5">•</span> Use the AI assistant if stuck</li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Center — Code Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor */}
          <div className="flex-1 overflow-hidden relative">
            <div className="absolute top-3 left-4 text-xs text-slate-500 font-mono z-10">
              {language === 'python' ? 'main.py' : language === 'javascript' ? 'main.js' : 'main.c'}
            </div>
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-full bg-slate-950 text-slate-100 font-mono text-sm p-4 pt-10 resize-none focus:outline-none leading-relaxed"
              style={{ fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace" }}
              placeholder="// Write your code here..."
            />
          </div>

          {/* Output Panel */}
          <div ref={outputRef} className="h-48 border-t border-slate-700 bg-slate-950 flex flex-col flex-shrink-0">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-800">
              <Terminal className="w-4 h-4 text-green-400" />
              <span className="text-xs font-medium text-slate-400">Output</span>
              {output && (
                <button onClick={() => setOutput('')} className="ml-auto text-slate-600 hover:text-slate-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {output ? (
                <pre className="text-sm font-mono text-green-400 whitespace-pre-wrap">{output}</pre>
              ) : (
                <p className="text-slate-600 text-sm font-mono">Click "Run Code" to see output here...</p>
              )}
            </div>
          </div>
        </div>

        {/* AI Assistant Panel */}
        {aiOpen && (
          <div className="w-72 flex-shrink-0 bg-slate-800 border-l border-slate-700 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-sm font-medium">AI Assistant</span>
              </div>
              <button onClick={() => setAiOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {aiMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-slate-700 text-slate-200 rounded-bl-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {aiTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-700 rounded-xl rounded-bl-sm px-4 py-3">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-slate-700">
              <div className="flex gap-2">
                <input
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleAiSend()}
                  placeholder="Ask a question..."
                  className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={handleAiSend}
                  className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
