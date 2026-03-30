import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Eye, EyeOff, FlaskConical, Mail, Palette } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { THEMES, applyTheme } from '../context/ThemeContext';

export default function AuthModal({ mode: initialMode, onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState('form'); // 'form' | 'otp' | 'theme'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('ocean');
  const [form, setForm] = useState({ name: '', email: '', password: '', department: 'CSE', role: 'student' });
  const { login, register } = useAuth();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    if (mode === 'register' && !form.name) return toast.error('Name is required');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');

    setLoading(true);
    try {
      if (mode === 'login') {
        const data = await login({ email: form.email, password: form.password });
        // Apply saved theme on login
        const userTheme = data?.user?.theme || 'ocean';
        applyTheme(userTheme);
        localStorage.setItem('vlab_color_theme', userTheme);
        toast.success('Welcome back!');
        onSuccess(data.user);
      } else {
        const { data } = await authAPI.sendOTP(form);
        if (data.otp) {
          toast.success(`OTP: ${data.otp} (dev mode)`, { duration: 30000 });
          setOtp(data.otp);
        } else {
          toast.success('OTP sent to your email!');
        }
        setStep('otp');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return toast.error('Enter valid 6-digit OTP');
    setLoading(true);
    try {
      await register({ email: form.email, otp });
      setStep('theme'); // Go to theme picker after OTP
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleThemeSelect = async () => {
    // Save theme to backend
    try {
      await authAPI.updateTheme({ email: form.email, theme: selectedTheme });
    } catch (_) {}
    applyTheme(selectedTheme);
    localStorage.setItem('vlab_color_theme', selectedTheme);
    toast.success('Account created!');
    const saved = JSON.parse(localStorage.getItem('vlab_user'));
    onSuccess(saved);
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 btn-accent rounded-xl flex items-center justify-center">
            {step === 'otp' ? <Mail className="w-5 h-5 text-white" /> : step === 'theme' ? <Palette className="w-5 h-5 text-white" /> : <FlaskConical className="w-5 h-5 text-white" />}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {step === 'otp' ? 'Verify Email' : step === 'theme' ? 'Choose Your Theme' : mode === 'login' ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {step === 'otp' ? `OTP sent to ${form.email}` : step === 'theme' ? 'Pick a color theme for your experience' : 'Virtual Lab Platform — Anna University'}
            </p>
          </div>
        </div>

        {/* Theme Picker Step */}
        {step === 'theme' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {THEMES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => { setSelectedTheme(t.value); applyTheme(t.value); }}
                  className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                    selectedTheme === t.value
                      ? 'border-slate-900 dark:border-white scale-105 shadow-lg'
                      : 'border-slate-200 dark:border-slate-600 hover:border-slate-400'
                  }`}
                >
                  <div className="flex gap-1.5 mb-2">
                    {t.colors.map((c) => (
                      <div key={c} className="w-5 h-5 rounded-full" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.name}</p>
                  {selectedTheme === t.value && (
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-white dark:bg-slate-900" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={handleThemeSelect}
              className="w-full py-2.5 btn-accent font-semibold rounded-lg transition-colors shadow-sm mt-2"
            >
              Start Learning →
            </button>
          </div>
        )}

        {/* OTP Step */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Enter 6-digit OTP</label>
              <input
                value={otp} onChange={(e) => setOtp(e.target.value)}
                placeholder="123456" maxLength={6}
                className={`${inputClass} text-center text-2xl tracking-widest font-bold`}
              />
            </div>
            <button type="submit" disabled={loading} className="w-full py-2.5 btn-accent disabled:opacity-60 font-semibold rounded-lg transition-colors shadow-sm">
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
            <button type="button" onClick={() => setStep('form')} className="w-full text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
              ← Back
            </button>
          </form>
        )}

        {/* Form Step */}
        {step === 'form' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" className={inputClass} />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
              <div className="relative">
                <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange} placeholder="••••••••" className={`${inputClass} pr-10`} />
                <button type="button" onClick={() => setShowPass((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Register As</label>
                <div className="grid grid-cols-2 gap-2">
                  {['student', 'teacher'].map((r) => (
                    <button key={r} type="button" onClick={() => setForm((f) => ({ ...f, role: r }))}
                      className={`py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${
                        form.role === r ? 'btn-accent border-transparent' : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                      }`}>
                      {r === 'student' ? '👨‍🎓 Student' : '👨‍🏫 Teacher'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                <select name="department" value={form.department} onChange={handleChange} className={inputClass}>
                  {['CSE','ECE','AI & DS','Cyber Security','MECH','CIVIL','IT','BME','CHEM','EEE'].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full py-2.5 btn-accent disabled:opacity-60 font-semibold rounded-lg transition-colors shadow-sm mt-2">
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 'form' && (
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-4">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-accent font-medium hover:underline">
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
