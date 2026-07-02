import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Camera, Users, X } from 'lucide-react';

export default function TeacherMonitor({ sessionToken, onClose }) {
  const [students, setStudents] = useState({});
  const imgRefs = useRef({});

  useEffect(() => {
    const SOCKET_URL = window.location.origin.includes('localhost') 
      ? 'http://localhost:5000' 
      : window.location.origin;
    const socket = io(SOCKET_URL, { transports: ['websocket'], extraHeaders: { 'ngrok-skip-browser-warning': 'true' } });

    socket.on('connect', () => {
      socket.emit('teacher-join', { sessionToken });
    });

    socket.on('student-joined', ({ studentId, studentName }) => {
      setStudents(prev => ({ ...prev, [studentId]: studentName }));
    });

    socket.on('frame', ({ studentId, studentName, data }) => {
      // Add student to list on first frame
      setStudents(prev => prev[studentId] ? prev : { ...prev, [studentId]: studentName });
      // Update img directly — no re-render
      const img = imgRefs.current[studentId];
      if (img) img.src = data;
    });

    socket.on('student-left', ({ studentId }) => {
      setStudents(prev => { const n = { ...prev }; delete n[studentId]; return n; });
      delete imgRefs.current[studentId];
    });

    return () => socket.disconnect();
  }, [sessionToken]);

  const studentList = Object.entries(students);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <h2 className="text-white font-bold text-lg">Live Monitoring</h2>
          <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full flex items-center gap-1">
            <Users className="w-3 h-3" /> {studentList.length} student{studentList.length !== 1 ? 's' : ''}
          </span>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Feeds */}
      <div className="flex-1 overflow-y-auto p-6">
        {studentList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <Camera className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg font-medium">Waiting for students to join...</p>
            <p className="text-sm mt-1">Students will appear here once they start the exam</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {studentList.map(([studentId, studentName]) => (
              <div key={studentId} className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-lg">
                <div className="relative bg-slate-950 aspect-video">
                  <img
                    ref={el => { if (el) imgRefs.current[studentId] = el; }}
                    alt={studentName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE
                  </div>
                </div>
                <div className="px-3 py-2">
                  <p className="text-white text-sm font-medium truncate">{studentName}</p>
                  <p className="text-green-400 text-xs">● Streaming</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
