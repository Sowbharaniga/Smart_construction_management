// routes/progress.js
const express = require('express');
const router = express.Router();
const Progress = require('../models/progress');

console.log('📁 Progress routes loaded');

// POST /api/progress - Create new progress record
// POST /api/progress - Create new progress record
router.post('/', async (req, res) => {
  try {
    console.log('🎯 POST /api/progress called');
    console.log('📦 Request body:', req.body);

    const { projectId, division, progress, date, description } = req.body;
    
    // Validate required fields
    if (!projectId || !division || !progress || !date) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: projectId, division, progress, date'
      });
    }

    console.log('💾 Creating progress record for project:', projectId);
    
    // Create progress record with the correct schema
    const newProgress = new Progress({
      projectId: projectId,
      division: division,
      progress: parseInt(progress),
      date: new Date(date),  // This will be stored as dateUpdated in the database
      description: description || '',
      media: [],
      viewed: false,
      messages: []
    });

    console.log('💾 Saving to database...');
    
    const savedProgress = await newProgress.save();
    console.log('✅ Progress record saved to DB:', savedProgress._id);
    console.log('✅ Saved record details:', savedProgress);

    res.status(201).json({
      success: true,
      message: 'Progress record created successfully',
      progressRecord: savedProgress
    });

  } catch (error) {
    console.error('❌ Error creating progress record:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error: ' + error.message
    });
  }
});

// GET /api/progress/project/:projectId - Get progress records for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    console.log('📋 GET progress for project:', projectId);

    console.log('🔍 Querying database for projectId:', projectId);
    
    // Use the correct field name for querying
    const progressRecords = await Progress.find({ projectId: projectId }).sort({ dateUpdated: -1 });
    
    console.log(`📋 Database query result: ${progressRecords.length} records found`);
    
    if (progressRecords.length === 0) {
      console.log('ℹ️ No records found for project:', projectId);
      return res.status(200).json({
        success: true,
        progressRecords: [],
        message: 'No progress records yet',
        projectId: projectId
      });
    }

    // Transform the data to match what frontend expects
    const transformedRecords = progressRecords.map(record => ({
      _id: record._id,
      projectId: record.projectId,
      division: record.division,
      progress: record.progress,
      date: record.dateUpdated, // Use dateUpdated as date
      description: record.description,
      media: record.media,
      viewed: record.viewed,
      messages: record.messages,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt
    }));

    res.status(200).json({
      success: true,
      progressRecords: transformedRecords,
      count: progressRecords.length,
      message: `Found ${progressRecords.length} progress records`
    });

  } catch (error) {
    console.error('❌ Error fetching progress records:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching progress records: ' + error.message
    });
  }
});

// GET /api/progress - Get ALL progress records (for debugging)
router.get('/', async (req, res) => {
  try {
    console.log('🔍 GET ALL progress records');
    const progressRecords = await Progress.find().sort({ createdAt: -1 });
    
    console.log(`📋 Found ${progressRecords.length} total progress records in database`);
    console.log('📋 All records:', progressRecords.map(record => ({
      _id: record._id,
      projectId: record.projectId,
      division: record.division,
      progress: record.progress,
      date: record.date
    })));
    
    res.status(200).json({
      success: true,
      progressRecords: progressRecords,
      totalCount: progressRecords.length,
      message: `Found ${progressRecords.length} total progress records`
    });
  } catch (error) {
    console.error('Error fetching all progress records:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching progress records'
    });
  }
});

module.exports = router;