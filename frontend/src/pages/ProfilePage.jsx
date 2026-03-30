import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import api from '../services/api';
import { User, Mail, BookOpen, Award, Clock, Target, Save, FlaskConical, Camera, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['CSE', 'ECE', 'AI & DS', 'Cyber Security', 'MECH', 'CIVIL', 'IT', 'BME', 'CHEM', 'EEE'];

export default function ProfilePage() {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', department: '' });
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef();

  useEffect(() => {
    userAPI.getProfile()
      .then(({ data }) => {
        setProfile(data);
        setForm({ name: data.user.name, department: data.user.department });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5MB');
    const reader = new FileReader();
    reader.onload = async () => {
      // Compress image using canvas
      const img = new Image();
      img.src = reader.result;
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const MAX = 200;
        const ratio = Math.min(MAX / img.width, MAX / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.7);
        try {
          const { data } = await userAPI.updateProfile({ avatar: base64 });
          const updatedUser = { ...user, avatar: base64 };
          localStorage.setItem('vlab_user', JSON.stringify(updatedUser));
          setProfile((p) => ({ ...p, user: { ...p.user, avatar: base64 } }));
          toast.success('Profile picture updated!');
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to update picture');
        }
      };
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(form);
      const updatedUser = { ...user, ...data.user };
      localStorage.setItem('vlab_user', JSON.stringify(updatedUser));
      setProfile((p) => ({ ...p, user: data.user }));
      setEditing(false);
      toast.success('Profile updated!');
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleMakeAdmin = async () => {
    const key = prompt('Enter admin secret key:');
    if (!key) return;
    try {
      const { data } = await api.post('/auth/make-admin', { secretKey: key });
      toast.success(data.message);
      setTimeout(() => { localStorage.removeItem('vlab_token'); localStorage.removeItem('vlab_user'); window.location.href = '/'; }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { stats, certificates } = profile || {};

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">My Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left — Avatar & Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 text-center">
              <div className="relative w-24 h-24 mx-auto mb-4">
                {profile?.user?.avatar ? (
                  <img src={profile.user.avatar} alt="avatar" className="w-24 h-24 rounded-full object-cover shadow-lg" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                    {profile?.user?.name?.[0]?.toUpperCase()}
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center shadow-md transition-colors"
                >
                  <Camera className="w-4 h-4 text-white" />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{profile?.user?.name}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{profile?.user?.email}</p>
              <span className={`inline-block mt-2 text-xs font-medium px-3 py-1 rounded-full ${
                profile?.user?.role === 'admin'
                  ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400'
                  : profile?.user?.role === 'teacher'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
              }`}>
                {profile?.user?.role === 'admin' ? '👑 Admin' : profile?.user?.role === 'teacher' ? '👨🏫 Teacher' : '🎓 Student'}
              </span>
              <div className="mt-3">
                <span className="text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full">
                  {profile?.user?.department}
                </span>
              </div>
              {profile?.user?.role === 'student' && (
                <button onClick={handleMakeAdmin} className="mt-4 flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400 hover:underline mx-auto">
                  <Shield className="w-3.5 h-3.5" /> Upgrade to Admin
                </button>
              )}
            </div>

            {/* Stats */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 space-y-4">
              <h3 className="font-semibold text-slate-900 dark:text-white">Statistics</h3>
              {[
                { icon: FlaskConical, label: 'Completed Labs', value: stats?.completedExperiments || 0, color: 'text-blue-500' },
                { icon: Target, label: 'Average Score', value: `${stats?.averageScore || 0}%`, color: 'text-violet-500' },
                { icon: Clock, label: 'Time Spent', value: `${Math.round((stats?.totalTimeSpent || 0) / 60)}h`, color: 'text-orange-500' },
                { icon: Award, label: 'Certificates', value: stats?.certificates || 0, color: 'text-yellow-500' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span className="text-sm text-slate-600 dark:text-slate-300">{label}</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Edit Form & Certificates */}
          <div className="lg:col-span-2 space-y-6">
            {/* Edit Profile */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-slate-900 dark:text-white text-lg">Personal Information</h3>
                {!editing && (
                  <button onClick={() => setEditing(true)} className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium">
                    Edit
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                  {editing ? (
                    <input
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <User className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-900 dark:text-white">{profile?.user?.name}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-500 dark:text-slate-400">{profile?.user?.email}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                  {editing ? (
                    <select
                      value={form.department}
                      onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  ) : (
                    <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <BookOpen className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-900 dark:text-white">{profile?.user?.department}</span>
                    </div>
                  )}
                </div>

                {editing && (
                  <div className="flex gap-3 pt-2">
                    <button onClick={() => setEditing(false)} className="flex-1 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium text-sm">
                      Cancel
                    </button>
                    <button onClick={handleSave} disabled={saving} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2.5 rounded-lg transition-colors font-medium text-sm">
                      <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Certificates */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white text-lg mb-4">Recent Certificates</h3>
              {certificates?.length === 0 ? (
                <p className="text-slate-400 dark:text-slate-500 text-sm text-center py-6">No certificates earned yet</p>
              ) : (
                <div className="space-y-3">
                  {certificates?.slice(0, 3).map((cert) => (
                    <div key={cert._id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl">
                      <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Award className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{cert.labTitle}</p>
                        <p className="text-xs text-slate-400">{cert.department} · {new Date(cert.issuedAt).toLocaleDateString('en-IN')}</p>
                      </div>
                      <span className="text-sm font-bold text-green-600 dark:text-green-400">{cert.score}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
