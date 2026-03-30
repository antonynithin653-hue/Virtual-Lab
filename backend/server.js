require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();

app.use(cors({ origin: '*', credentials: false }));
app.use(express.json({ limit: '5mb' }));
app.use((req, res, next) => {
  res.setHeader('ngrok-skip-browser-warning', 'true');
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/labs', require('./routes/labs'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/certificates', require('./routes/certificates'));
app.use('/api/users', require('./routes/users'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/sessions', require('./routes/sessions'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', message: 'Virtual Lab API running' }));

// Serve frontend in production
const frontendDist = path.join(__dirname, '../frontend/dist');
const fs = require('fs');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    }
  });
  console.log('Serving frontend from dist/');
}

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

async function startServer() {
  try {
    let mongoUri = process.env.MONGO_URI;

    // If Atlas connection fails or not set, use in-memory MongoDB
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      console.log('MongoDB Atlas connected');
    } catch (atlasErr) {
      console.log('Atlas connection failed, switching to local MongoDB...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      await mongoose.connect(mongoUri);
      console.log('Local MongoDB connected');
      global._mongod = mongod;
    }

    const { seedOnStartup } = require('./controllers/labController');
    await seedOnStartup();

    app.listen(process.env.PORT, () =>
      console.log(`Server running on http://localhost:${process.env.PORT}`)
    );
  } catch (err) {
    console.error('Failed to start server:', err.message);
  }
}

startServer();
