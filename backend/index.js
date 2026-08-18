const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Catch Body Parser SyntaxErrors to prevent HTML responses
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Invalid JSON payload in request body' });
  }
  next(err);
});


// Routes - MAKE SURE NO DUPLICATES
const authRoutes = require('./routes/auth');
const clientRequestRoutes = require('./routes/clientRequests');
const projectRoutes = require('./routes/projects');
const progressRoutes = require('./routes/progress');
const materialRoutes = require('./routes/materials');
const laborRoutes = require('./routes/labor');

// DEBUG: Check route loading
console.log('🔍 Loading routes...');
console.log('  - Material routes loaded:', !!materialRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/requestform', clientRequestRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/labor', laborRoutes);

console.log('✅ All routes mounted');

// MongoDB connection handling (Cloud Atlas, Local, or In-Memory fallback)
const connectDB = async () => {
  const primaryUri = process.env.MONGODB_URI;
  
  if (primaryUri && !primaryUri.includes('<username>')) {
    try {
      console.log('🔄 Connecting to configured MongoDB instance...');
      await mongoose.connect(primaryUri);
      console.log('✅ MongoDB connected successfully to MongoDB Atlas!');
      return;
    } catch (err) {
      console.error('❌ Error connecting to MongoDB Atlas:', err.message);
    }
  }

  // Fallback to local MongoDB or in-memory
  const localUri = 'mongodb://127.0.0.1:27017/construction_management';
  try {
    console.log('🔄 Connecting to local MongoDB:', localUri);
    await mongoose.connect(localUri, { serverSelectionTimeoutMS: 3000 });
    console.log('✅ MongoDB connected successfully to local instance!');
  } catch (err) {
    console.warn('⚠️ Local MongoDB on port 27017 is not reachable. Starting In-Memory MongoDB fallback...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const memoryUri = mongod.getUri();
      console.log('🚀 In-Memory MongoDB server started at:', memoryUri);
      await mongoose.connect(memoryUri);
      console.log('✅ Connected successfully to In-Memory MongoDB!');
    } catch (memErr) {
      console.error('❌ Failed to start In-Memory MongoDB fallback:', memErr.message);
    }
  }
};

connectDB();

// Test route
app.get('/test', (req, res) => {
    res.json({ message: 'Backend is working!' });
});

// 404 Handler - Ensure backend always returns JSON 404 instead of HTML
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `API Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Something went wrong!', error: err.message });
});

const PORT = process.env.PORT || 3001;
if (require.main === module) {
  app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;