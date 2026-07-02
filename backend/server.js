require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  maxHttpBufferSize: 1e7, // 10MB for frame data
});

// rooms[sessionToken] = { teacherSocketId, students: { [studentId]: { socketId, name } } }
const rooms = {};

io.on('connection', (socket) => {

  socket.on('teacher-join', ({ sessionToken }) => {
    if (!rooms[sessionToken]) rooms[sessionToken] = { teacherSocketId: null, students: {} };
    rooms[sessionToken].teacherSocketId = socket.id;
    socket.join(sessionToken);
    // Tell all existing students to start streaming
    Object.values(rooms[sessionToken].students).forEach(({ socketId }) => {
      io.to(socketId).emit('start-stream');
    });
  });

  socket.on('student-join', ({ sessionToken, studentId, studentName }) => {
    if (!rooms[sessionToken]) rooms[sessionToken] = { teacherSocketId: null, students: {} };
    rooms[sessionToken].students[studentId] = { socketId: socket.id, name: studentName };
    socket.join(sessionToken);
    const { teacherSocketId } = rooms[sessionToken];
    if (teacherSocketId) {
      io.to(teacherSocketId).emit('student-joined', { studentId, studentName });
      socket.emit('start-stream');
    }
  });

  // Student sends a video frame → forward to teacher
  socket.on('frame', ({ sessionToken, studentId, studentName, data }) => {
    const room = rooms[sessionToken];
    if (!room?.teacherSocketId) return;
    io.to(room.teacherSocketId).emit('frame', { studentId, studentName, data });
  });

  socket.on('disconnect', () => {
    for (const token in rooms) {
      const room = rooms[token];
      if (room.teacherSocketId === socket.id) room.teacherSocketId = null;
      for (const sid in room.students) {
        if (room.students[sid].socketId === socket.id) {
          delete room.students[sid];
          io.to(token).emit('student-left', { studentId: sid });
        }
      }
    }
  });
});

app.use(cors({ origin: '*', credentials: false }));
app.use(express.json({ limit: '5mb' }));
app.use((req, res, next) => {
  res.setHeader('ngrok-skip-browser-warning', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  // Auto-skip ngrok browser warning by redirecting with query param
  if (req.headers['user-agent']?.includes('Mozilla') &&
      !req.path.startsWith('/api') &&
      !req.path.startsWith('/assets') &&
      !req.path.startsWith('/socket.io') &&
      !req.query['ngrok-skip-browser-warning']) {
    return res.redirect(301, `${req.url}${req.url.includes('?') ? '&' : '?'}ngrok-skip-browser-warning=true`);
  }
  next();
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/labs', require('./routes/labs'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/certificates', require('./routes/certificates'));
app.use('/api/users', require('./routes/users'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/sessions', require('./routes/sessions'));

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

const frontendDist = path.join(__dirname, '../frontend/dist');
const fs = require('fs');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use((err, req, res, next) => { res.status(500).json({ message: 'Internal server error' }); });

async function startServer() {
  try {
    let mongoUri = process.env.MONGO_URI;
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      console.log('MongoDB connected');
    } catch {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      await mongoose.connect(mongoUri);
      console.log('In-memory MongoDB connected');
      global._mongod = mongod;
    }
    const { seedOnStartup } = require('./controllers/labController');
    await seedOnStartup();
    server.listen(process.env.PORT, () => console.log(`Server on http://localhost:${process.env.PORT}`));
  } catch (err) {
    console.error('Failed to start:', err.message);
  }
}

startServer();
