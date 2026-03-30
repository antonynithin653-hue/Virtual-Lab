import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FlaskConical, Code2, BarChart3, Brain, Cpu, Database,
  ArrowRight, CheckCircle2, Play, Users, Award, Zap,
  ShieldAlert, Wrench, Building2, Monitor, HeartPulse, FlaskRound, Zap as ZapIcon
} from 'lucide-react';

const features = [
  { icon: FlaskConical, title: 'Virtual Experiments', desc: 'Run real lab experiments in a safe, simulated environment with instant feedback.', color: 'blue' },
  { icon: Code2, title: 'Code Workspace', desc: 'Write, run, and debug code with syntax highlighting and AI-powered suggestions.', color: 'violet' },
  { icon: Brain, title: 'AI Assistant', desc: 'Get intelligent hints, explanations, and step-by-step guidance from our AI tutor.', color: 'orange' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Track your progress, scores, and time spent with detailed performance insights.', color: 'green' },
];

const departments = [
  { icon: Database, name: 'Computer Science', code: 'CSE', labs: 24, color: 'from-blue-500 to-cyan-500', desc: 'Data structures, algorithms, OS, networks' },
  { icon: Cpu, name: 'Electronics & Comm.', code: 'ECE', labs: 18, color: 'from-violet-500 to-purple-500', desc: 'Circuits, signals, embedded systems' },
  { icon: Brain, name: 'AI & Data Science', code: 'AI & DS', labs: 20, color: 'from-orange-500 to-pink-500', desc: 'ML, deep learning, data analytics' },
  { icon: ShieldAlert, name: 'Cyber Security', code: 'Cyber Security', labs: 16, color: 'from-red-500 to-rose-500', desc: 'Cryptography, ethical hacking, network security' },
  { icon: Wrench, name: 'Mechanical Engg.', code: 'MECH', labs: 15, color: 'from-yellow-500 to-orange-500', desc: 'Thermodynamics, stress analysis, fluid mechanics' },
  { icon: Building2, name: 'Civil Engineering', code: 'CIVIL', labs: 14, color: 'from-stone-500 to-amber-600', desc: 'Structural analysis, concrete design, surveying' },
  { icon: Monitor, name: 'Information Tech.', code: 'IT', labs: 18, color: 'from-teal-500 to-green-500', desc: 'Networking, REST APIs, web technologies' },
  { icon: HeartPulse, name: 'Biomedical Engg.', code: 'BME', labs: 12, color: 'from-pink-500 to-rose-400', desc: 'ECG analysis, biosignals, medical devices' },
  { icon: FlaskRound, name: 'Chemical Engg.', code: 'CHEM', labs: 13, color: 'from-lime-500 to-emerald-500', desc: 'Reaction balancing, thermodynamics, gas laws' },
  { icon: ZapIcon, name: 'Electrical Engg.', code: 'EEE', labs: 16, color: 'from-amber-500 to-yellow-400', desc: 'DC/AC circuits, power systems, machines' },
];

const steps = [
  { step: '01', title: 'Choose Experiment', desc: 'Browse labs by department or difficulty' },
  { step: '02', title: 'Study Theory', desc: 'Read concepts, algorithms, and pre-lab material' },
  { step: '03', title: 'Write & Run Code', desc: 'Implement in the interactive workspace' },
  { step: '04', title: 'Get AI Feedback', desc: 'Receive instant analysis and suggestions' },
  { step: '05', title: 'Track Progress', desc: 'View scores and performance analytics' },
];

const stats = [
  { icon: Users, value: '10,000+', label: 'Active Students' },
  { icon: FlaskConical, value: '62+', label: 'Lab Experiments' },
  { icon: Award, value: '98%', label: 'Satisfaction Rate' },
  { icon: Zap, value: '10 Depts', label: 'Covered' },
];

const colorMap = {
  blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
  violet: 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400',
  orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
  green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
};

export default function HomePage({ onAuthClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => user ? navigate('/labs') : onAuthClick('register');

  return (
    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-28 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 -z-10" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-400/10 dark:bg-blue-500/5 rounded-full blur-3xl -z-10" />

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium px-4 py-2 rounded-full mb-6 border border-blue-100 dark:border-blue-800">
            <Zap className="w-4 h-4" /> Anna University — Official Virtual Lab Platform
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6 tracking-tight">
            Learn by Doing,{' '}
            <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              Not Just Reading
            </span>
          </h1>

          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Experience hands-on engineering labs from your browser. Write code, run experiments, and get AI-powered feedback — anytime, anywhere.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleCTA}
              className="flex items-center justify-center gap-2 btn-accent font-semibold px-8 py-4 rounded-xl transition-all shadow-lg hover:-translate-y-0.5"
            >
              <Play className="w-5 h-5" /> Start Experiment
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center justify-center gap-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-semibold px-8 py-4 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Explore Features <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-6 mt-12 text-sm text-slate-500 dark:text-slate-400">
            {['No installation required', 'AI-powered feedback', 'Free for AU students'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-500" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center">
              <Icon className="w-6 h-6 text-blue-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything you need to excel</h2>
            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              A complete learning ecosystem built for engineering students at Anna University.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="group bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colorMap[color]}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Departments */}
      <section id="departments" className="py-24 px-4 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Explore by Department</h2>
            <p className="text-lg text-slate-500 dark:text-slate-400">Specialized labs for every engineering discipline.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {departments.map(({ icon: Icon, name, code, labs, color, desc }) => (
              <div
                key={code}
                onClick={() => user ? navigate(`/labs?department=${code}`) : onAuthClick('register')}
                className="group bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer overflow-hidden relative"
              >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-5 rounded-full -translate-y-8 translate-x-8`} />
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-lg`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-bold text-xl mb-1">{name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{desc}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{labs} experiments</span>
                  <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="about" className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How it works</h2>
            <p className="text-lg text-slate-500 dark:text-slate-400">From theory to execution in 5 simple steps.</p>
          </div>
          <div className="space-y-4">
            {steps.map(({ step, title, desc }, i) => (
              <div key={step} className="flex items-start gap-6 p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {step}
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">{title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-blue-600 to-violet-600 rounded-3xl p-12 text-center text-white shadow-2xl shadow-blue-500/20">
          <h2 className="text-4xl font-bold mb-4">Ready to start your first experiment?</h2>
          <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">Join thousands of Anna University students already learning through hands-on virtual labs.</p>
          <button
            onClick={handleCTA}
            className="bg-white font-bold px-10 py-4 rounded-xl hover:opacity-90 transition-colors shadow-lg text-accent"
          >
            Get Started Free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 px-4 text-center text-sm text-slate-400 dark:text-slate-500">
        <div className="flex items-center justify-center gap-2 mb-2">
          <FlaskConical className="w-4 h-4 text-blue-500" />
          <span className="font-medium text-slate-600 dark:text-slate-300">VirtualLab AU</span>
        </div>
        <p>© {new Date().getFullYear()} Anna University Virtual Lab Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
