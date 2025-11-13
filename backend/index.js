const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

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

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/construction_management', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.log('MongoDB connection error:', err));

// Test route
app.get('/test', (req, res) => {
    res.json({ message: 'Backend is working!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});