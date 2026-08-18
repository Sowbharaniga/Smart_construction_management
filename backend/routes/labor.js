const express = require('express');
const Labor = require('../models/labor');
// Comment out auth temporarily for testing
// const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get all labor records for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    console.log('📥 Fetching labor records for project:', req.params.projectId);
    
    // Validate projectId format
    if (!req.params.projectId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format'
      });
    }

    const laborRecords = await Labor.find({ projectId: req.params.projectId })
      .sort({ date: -1, createdAt: -1 });
    
    const totalLaborCost = laborRecords.reduce((sum, record) => sum + record.totalWage, 0);
    
    console.log('📤 Found labor records:', laborRecords.length);
    
    res.json({
      success: true,
      laborRecords,
      totalLaborCost
    });
  } catch (error) {
    console.error('❌ Error fetching labor records:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching labor records',
      error: error.message
    });
  }
});

// Alias: Get all labor records for a project via /:projectId
router.get('/:projectId', async (req, res, next) => {
  if (!req.params.projectId.match(/^[0-9a-fA-F]{24}$/)) {
    return next();
  }
  try {
    console.log('📥 Fetching labor records via /:projectId for project:', req.params.projectId);
    const laborRecords = await Labor.find({ projectId: req.params.projectId })
      .sort({ date: -1, createdAt: -1 });
    const totalLaborCost = laborRecords.reduce((sum, record) => sum + (record.totalWage || 0), 0);
    return res.json({
      success: true,
      laborRecords,
      totalLaborCost
    });
  } catch (error) {
    console.error('❌ Error fetching labor records:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Server error while fetching labor records',
      error: error.message
    });
  }
});

// Create new labor record

router.post('/', async (req, res) => {
  try {
    console.log('📥 Received labor record data:', req.body);
    
    const { projectId, laborType, numberOfWorkers, date, rate, description } = req.body;
    
    // Validate required fields
    if (!projectId || !laborType || !numberOfWorkers || !date || !rate) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: projectId, laborType, numberOfWorkers, date, rate'
      });
    }

    // Validate projectId format
    if (!projectId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format'
      });
    }

    const labor = new Labor({
      projectId,
      laborType,
      numberOfWorkers: parseInt(numberOfWorkers),
      date: new Date(date),
      rate: parseInt(rate),
      description: description || ''
    });
    
    const savedLabor = await labor.save();
    
    console.log('✅ Labor record saved to database:', savedLabor._id);
    
    res.status(201).json({
      success: true,
      message: 'Labor record created successfully',
      labor: savedLabor
    });
  } catch (error) {
    console.error('❌ Error creating labor record:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        error: error.message
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Server error while creating labor record',
      error: error.message
    });
  }
});

// Update labor record
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { laborType, numberOfWorkers, date, rate, description } = req.body;
    
    // Validate ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid labor record ID format'
      });
    }

    const labor = await Labor.findByIdAndUpdate(
      id,
      {
        laborType,
        numberOfWorkers: parseInt(numberOfWorkers),
        date: new Date(date),
        rate: parseInt(rate),
        description: description || ''
      },
      { new: true, runValidators: true }
    );
    
    if (!labor) {
      return res.status(404).json({
        success: false,
        message: 'Labor record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Labor record updated successfully',
      labor
    });
  } catch (error) {
    console.error('Error updating labor record:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating labor record',
      error: error.message
    });
  }
});

// Delete labor record
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ID format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid labor record ID format'
      });
    }

    const labor = await Labor.findByIdAndDelete(id);
    
    if (!labor) {
      return res.status(404).json({
        success: false,
        message: 'Labor record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Labor record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting labor record:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting labor record',
      error: error.message
    });
  }
});

module.exports = router;