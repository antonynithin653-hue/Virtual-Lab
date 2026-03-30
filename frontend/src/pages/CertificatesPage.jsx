import { useState, useEffect } from 'react';
import { certificateAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Award, Download, Calendar, FlaskConical } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CertificatesPage() {
  const { user } = useAuth();
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    certificateAPI.getAll()
      .then(({ data }) => setCerts(data))
      .catch(() => toast.error('Failed to load certificates'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 620;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 900, 620);

      // Border
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 880, 600);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, 860, 580);

      // Top bar
      const grad = ctx.createLinearGradient(0, 0, 900, 0);
      grad.addColorStop(0, '#2563eb');
      grad.addColorStop(1, '#7c3aed');
      ctx.fillStyle = grad;
      ctx.fillRect(20, 20, 860, 8);
      ctx.fillRect(20, 592, 860, 8);

      // Title
      ctx.fillStyle = '#2563eb';
      ctx.font = 'bold 22px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('VirtualLab AU — Anna University', 450, 80);

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 36px Arial';
      ctx.fillText('Certificate of Completion', 450, 140);

      ctx.fillStyle = '#64748b';
      ctx.font = '18px Arial';
      ctx.fillText('This is to certify that', 450, 185);

      // Name
      ctx.fillStyle = '#2563eb';
      ctx.font = 'bold 48px Arial';
      ctx.fillText(user?.name || '', 450, 250);

      ctx.fillStyle = '#64748b';
      ctx.font = '18px Arial';
      ctx.fillText('has successfully completed the experiment', 450, 290);

      // Lab title
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 26px Arial';
      ctx.fillText(selected.labTitle, 450, 345);

      ctx.fillStyle = '#64748b';
      ctx.font = '16px Arial';
      ctx.fillText(`${selected.department} Department`, 450, 375);

      // Score & Date
      ctx.fillStyle = '#16a34a';
      ctx.font = 'bold 32px Arial';
      ctx.fillText(`${selected.score}%`, 300, 450);
      ctx.fillStyle = '#64748b';
      ctx.font = '14px Arial';
      ctx.fillText('Score Achieved', 300, 475);

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 16px Arial';
      ctx.fillText(new Date(selected.issuedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }), 600, 450);
      ctx.fillStyle = '#64748b';
      ctx.font = '14px Arial';
      ctx.fillText('Date of Issue', 600, 475);

      // Certificate ID
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      ctx.fillText(`Certificate ID: ${selected.certificateId}`, 450, 560);



      const link = document.createElement('a');
      link.download = `certificate-${selected.certificateId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    draw();
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">My Certificates</h1>
          <p className="text-slate-500 dark:text-slate-400">Certificates earned by completing lab experiments with 60%+ score.</p>
        </div>

        {certs.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
            <Award className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-xl font-semibold text-slate-500 dark:text-slate-400">No certificates yet</p>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Complete a lab quiz with 60%+ to earn your first certificate</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certs.map((cert) => (
              <div
                key={cert._id}
                onClick={() => setSelected(cert)}
                className="group bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{cert.labTitle}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{cert.department}</p>
                <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(cert.issuedAt).toLocaleDateString('en-IN')}</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">{cert.score}%</span>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <p className="text-xs text-slate-400 font-mono">{cert.certificateId}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Certificate Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)}>
            <div className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
              {/* Certificate Design */}
              <div className="bg-white rounded-2xl p-10 shadow-2xl border-8 border-double border-yellow-400 relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-violet-600 to-blue-600" />
                <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-violet-600 to-blue-600" />

                <div className="text-center">

                  <div className="flex items-center justify-center gap-2 mb-2">
                    <FlaskConical className="w-6 h-6 text-blue-600" />
                    <span className="text-blue-600 font-bold text-lg">VirtualLab AU</span>
                  </div>
                  <p className="text-slate-400 text-sm mb-6">Anna University Virtual Lab Platform</p>

                  <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <Award className="w-10 h-10 text-white" />
                  </div>

                  <h2 className="text-2xl font-bold text-slate-800 mb-1">Certificate of Completion</h2>
                  <p className="text-slate-500 text-sm mb-6">This is to certify that</p>

                  <h3 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent mb-2">{user?.name}</h3>
                  <p className="text-slate-500 mb-6">has successfully completed the experiment</p>

                  <div className="bg-slate-50 rounded-xl px-6 py-4 mb-6 inline-block">
                    <h4 className="text-xl font-bold text-slate-800">{selected.labTitle}</h4>
                    <p className="text-slate-500 text-sm">{selected.department} Department</p>
                  </div>

                  <div className="flex items-center justify-center gap-8 mb-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-green-600">{selected.score}%</p>
                      <p className="text-xs text-slate-400">Score Achieved</p>
                    </div>
                    <div className="w-px h-12 bg-slate-200" />
                    <div className="text-center">
                      <p className="text-sm font-semibold text-slate-700">{new Date(selected.issuedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      <p className="text-xs text-slate-400">Date of Issue</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-mono">Certificate ID: {selected.certificateId}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-4">
                <button onClick={() => setSelected(null)} className="flex-1 py-3 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  Close
                </button>
                <button onClick={handleDownload} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition-colors">
                  <Download className="w-4 h-4" /> Download PNG
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
