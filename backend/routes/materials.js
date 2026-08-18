const express = require('express');
const Material = require('../models/material');
const router = express.Router();

console.log('✅ Materials routes file loaded with database queries!');

// Test route
router.get('/test', (req, res) => {
  console.log('🔧 Materials test route hit');
  res.json({ message: 'Materials API is working!' });
});

// Get all material records for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    console.log('📥 Fetching material records for project:', req.params.projectId);
    
    const materialRecords = await Material.find({ projectId: req.params.projectId })
      .sort({ date: -1, createdAt: -1 });
    
    console.log('📊 Found records in DB:', materialRecords.length);
    
    // Separate usage and purchase records
    const usageRecords = materialRecords.filter(record => record.recordType === 'usage');
    const purchaseRecords = materialRecords.filter(record => record.recordType === 'purchase');
    
    const totalMaterialCost = purchaseRecords.reduce((sum, record) => sum + (record.totalCost || 0), 0);
    
    console.log('📤 Sending response with data:', {
      total: materialRecords.length,
      usage: usageRecords.length,
      purchase: purchaseRecords.length,
      totalCost: totalMaterialCost
    });
    
    res.json({
      success: true,
      materialRecords: materialRecords,
      usageRecords,
      purchaseRecords,
      totalMaterialCost
    });
  } catch (error) {
    console.error('❌ Error fetching material records:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching material records',
      error: error.message
    });
  }
});

// Alias: Get all material records for a project via /:projectId
router.get('/:projectId', async (req, res, next) => {
  // If param is 'usage' or 'purchase' or 'test', skip to next route
  if (['usage', 'purchase', 'test'].includes(req.params.projectId)) {
    return next();
  }
  try {
    console.log('📥 Fetching material records via /:projectId for project:', req.params.projectId);
    const materialRecords = await Material.find({ projectId: req.params.projectId })
      .sort({ date: -1, createdAt: -1 });
    
    const usageRecords = materialRecords.filter(record => record.recordType === 'usage');
    const purchaseRecords = materialRecords.filter(record => record.recordType === 'purchase');
    const totalMaterialCost = purchaseRecords.reduce((sum, record) => sum + (record.totalCost || 0), 0);
    
    return res.json({
      success: true,
      materialRecords,
      usageRecords,
      purchaseRecords,
      totalMaterialCost
    });
  } catch (error) {
    console.error('❌ Error fetching material records:', error);
    return res.status(500).json({ 
      success: false,
      message: 'Server error while fetching material records',
      error: error.message
    });
  }
});

// Create new material usage record

router.post('/usage', async (req, res) => {
  try {
    console.log('📥 Received material usage data:', req.body);
    
    const { projectId, materialType, division, quantity, unit, description, date } = req.body;

    // Validate required fields
    if (!projectId || !materialType || !quantity || !date) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: projectId, materialType, quantity, date'
      });
    }

    const material = new Material({
      projectId,
      materialType,
      division: division || '',
      quantity: parseInt(quantity),
      unit: unit || '',
      description: description || '',
      date: new Date(date),
      recordType: 'usage'
    });
    
    const savedMaterial = await material.save();
    
    console.log('✅ Material usage record saved to database:', savedMaterial._id);
    
    res.status(201).json({
      success: true,
      message: 'Material usage record created successfully',
      material: savedMaterial
    });
  } catch (error) {
    console.error('❌ Error creating material usage record:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while creating material usage record',
      error: error.message
    });
  }
});

// Create new material purchase record
router.post('/purchase', async (req, res) => {
  try {
    console.log('📥 Received material purchase data:', req.body);
    
    const { projectId, materialType, date, quantity, supplier, unitPrice, deliveryNote, invoiceNumber } = req.body;

    // Validate required fields
    if (!projectId || !materialType || !quantity || !date || !supplier || !unitPrice) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: projectId, materialType, quantity, date, supplier, unitPrice'
      });
    }

    const material = new Material({
      projectId,
      materialType,
      quantity: parseInt(quantity),
      date: new Date(date),
      supplier,
      unitPrice: parseFloat(unitPrice),
      deliveryNote: deliveryNote || '',
      invoiceNumber: invoiceNumber || '',
      recordType: 'purchase'
    });
    
    const savedMaterial = await material.save();
    
    console.log('✅ Material purchase record saved to database:', savedMaterial._id);
    
    res.status(201).json({
      success: true,
      message: 'Material purchase record created successfully',
      material: savedMaterial
    });
  } catch (error) {
    console.error('❌ Error creating material purchase record:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while creating material purchase record',
      error: error.message
    });
  }
});

// Update material record
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    // Calculate totalCost for purchase records
    if (updateData.recordType === 'purchase' && updateData.unitPrice && updateData.quantity) {
      updateData.totalCost = updateData.unitPrice * updateData.quantity;
    }

    const material = await Material.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Material record updated successfully',
      material
    });
  } catch (error) {
    console.error('Error updating material record:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating material record',
      error: error.message
    });
  }
});

// Delete material record
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const material = await Material.findByIdAndDelete(id);
    
    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material record not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Material record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting material record:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting material record',
      error: error.message
    });
  }
});

module.exports = router;