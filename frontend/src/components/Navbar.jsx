import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme, THEMES } from '../context/ThemeContext';
import { Sun, Moon, Menu, X, FlaskConical, LogOut, LayoutDashboard, BookOpen, User, Award, Shield, Users, Palette } from 'lucide-react';

export default function Navbar({ onAuthClick }) {
  const { user, logout } = useAuth();
  const { dark, toggle, theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = user
    ? [
        { label: 'Labs', to: '/labs', icon: BookOpen },
        { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
        { label: 'Certificates', to: '/certificates', icon: Award },
        { label: 'Profile', to: '/profile', icon: User },
        ...(user.role === 'teacher' || user.role === 'admin' ? [{ label: 'Sessions', to: '/teacher', icon: Users }] : []),
        ...(user.role === 'admin' ? [{ label: 'Admin', to: '/admin', icon: Shield }] : []),
      ]
    : [
        { label: 'Features', to: '/', hash: 'features' },
        { label: 'Departments', to: '/', hash: 'departments' },
        { label: 'About', to: '/', hash: 'about' },
      ];

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-600 dark:text-blue-400">
            <FlaskConical className="w-7 h-7" />
            <span>VirtualLab <span className="text-slate-500 dark:text-slate-400 font-normal text-sm">AU</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.hash ? `#${link.hash}` : link.to}
                onClick={link.hash ? (e) => { e.preventDefault(); document.getElementById(link.hash)?.scrollIntoView({ behavior: 'smooth' }); } : undefined}
                className={`text-sm font-medium transition-colors hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer ${
                  location.pathname === link.to
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowPalette((p) => !p)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Change color"
              >
                <Palette className="w-5 h-5" />
              </button>
              {showPalette && (
                <div className="absolute right-0 top-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-3 flex gap-2 z-50">
                  {THEMES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => { setTheme(t.value); setShowPalette(false); }}
                      title={t.name}
                      className={`flex gap-0.5 p-1 rounded-lg border-2 transition-all hover:scale-105 ${
                        theme === t.value ? 'border-slate-900 dark:border-white' : 'border-transparent'
                      }`}
                    >
                      {t.colors.map((c) => (
                        <div key={c} className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                      ))}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={toggle}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {user.avatar ? (
                    <img src={user.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
                      {user.name[0].toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{user.name.split(' ')[0]}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm text-slate-500 hover:text-red-500 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => onAuthClick('login')}
                  className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-3 py-1.5"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onAuthClick('register')}
                  className="text-sm font-medium btn-accent px-4 py-2 rounded-lg transition-colors shadow-sm"
                >
                  Get Started
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.hash ? `#${link.hash}` : link.to}
              onClick={link.hash ? (e) => { e.preventDefault(); setMenuOpen(false); document.getElementById(link.hash)?.scrollIntoView({ behavior: 'smooth' }); } : () => setMenuOpen(false)}
              className="block text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 cursor-pointer"
            >
              {link.label}
            </a>
          ))}
          {!user && (
            <div className="flex gap-2 pt-2">
              <button onClick={() => { onAuthClick('login'); setMenuOpen(false); }} className="flex-1 text-sm border border-slate-300 dark:border-slate-600 rounded-lg py-2 text-slate-700 dark:text-slate-200">Sign In</button>
              <button onClick={() => { onAuthClick('register'); setMenuOpen(false); }} className="flex-1 text-sm bg-blue-600 text-white rounded-lg py-2">Get Started</button>
            </div>
          )}
          {user && (
            <button onClick={handleLogout} className="text-sm text-red-500 font-medium">Logout</button>
          )}
        </div>
      )}
    </nav>
  );
}
