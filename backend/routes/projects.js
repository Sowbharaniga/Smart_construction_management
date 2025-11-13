const express = require('express');
const User = require('../models/user');
const Project = require('../models/project');
const Labor = require("../models/labor");
const Material = require("../models/material");
const Progress = require('../models/progress');
const { upload, cloudinary } = require('../middleware/upload');
const { authenticateToken } = require('../middleware/auth');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// Create a New Project with Local Image Upload
router.post('/', authenticateToken, upload.single('projectImage'), async (req, res) => {
  try {
    console.log('Received project creation request');
    console.log('Request body:', req.body);
    console.log('File:', req.file);

    const {
      projectName,
      location,
      cost,
      startingDate,
      deadline,
      totalLandArea,
      typeOfConstruction,
      divisions,
      email,
    } = req.body;

    // Validate required fields
    if (!projectName || !location || !cost || !startingDate || !deadline || !totalLandArea || !typeOfConstruction || !email) {
      return res.status(400).json({ 
        message: 'All required fields must be provided',
        required: ['projectName', 'location', 'cost', 'startingDate', 'deadline', 'totalLandArea', 'typeOfConstruction', 'email']
      });
    }

    // Find client by email
    const client = await User.findOne({ email });
    if (!client) {
      return res.status(404).json({ 
        message: 'Client not found with this email',
        email: email
      });
    }

    let imageUrl = null;
    if (req.file) {
      imageUrl = '/uploads/' + req.file.filename;
      console.log('Image saved at:', imageUrl);
    }

    // Parse divisions if provided
    let divisionsArray = [];
    try {
      divisionsArray = divisions ? JSON.parse(divisions) : [];
    } catch (parseError) {
      console.warn('Failed to parse divisions, using empty array:', parseError);
      divisionsArray = [];
    }

    // Create new project
    const newProject = new Project({
      projectName: projectName.trim(),
      location: location.trim(),
      cost: parseFloat(cost),
      startingDate: new Date(startingDate),
      deadline: new Date(deadline),
      totalLandArea: totalLandArea.trim(),
      typeOfConstruction: typeOfConstruction.trim(),
      divisions: divisionsArray,
      clientId: client._id,
      imageUrl,
      status: 'ongoing'
    });

    const savedProject = await newProject.save();
    console.log('Project saved successfully:', savedProject._id);

    // Add project to client's projects array
    client.projects.push(savedProject._id);
    await client.save();

    res.status(201).json({ 
      message: 'Project created successfully', 
      project: savedProject 
    });

  } catch (error) {
    console.error('Error creating project:', error);
    
    // More specific error messages
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors 
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Project with this name already exists' 
      });
    }

    res.status(500).json({ 
      message: 'Server error while creating project', 
      error: error.message 
    });
  }
});

// Get All Projects
router.get('/', authenticateToken, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('clientId', 'name email phone')
      .sort({ createdAt: -1 });
    
    res.status(200).json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ 
      message: 'Error fetching projects', 
      error: error.message 
    });
  }
});

// Get Client Projects
router.get('/client/projects', authenticateToken, async (req, res) => {
  try {
    const { clientId } = req.query;

    if (!clientId) {
      return res.status(400).json({ message: 'Client ID is required' });
    }

    const projects = await Project.find({ clientId })
      .populate('clientId', 'name email phone')
      .populate('progressUpdates')
      .sort({ createdAt: -1 })
      .select('projectName location cost startingDate deadline totalLandArea typeOfConstruction imageUrl status progressUpdates');

    // Get unviewed progress count for each project
    const projectsWithUnviewed = await Promise.all(
      projects.map(async (project) => {
        const unviewedCount = await Progress.countDocuments({
          projectId: project._id,
          viewed: false
        });
        return {
          ...project.toObject(),
          unviewedCount
        };
      })
    );

    res.status(200).json({
      projects: projectsWithUnviewed,
      totalUnviewed: projectsWithUnviewed.reduce((sum, project) => sum + project.unviewedCount, 0)
    });
  } catch (error) {
    console.error('Error fetching client projects:', error);
    res.status(500).json({ 
      message: 'Error fetching client projects', 
      error: error.message 
    });
  }
});

// Get Project Metrics
router.get('/metrics', authenticateToken, async (req, res) => {
  try {
    const ongoingProjects = await Project.countDocuments({ status: 'ongoing' });
    const completedProjects = await Project.countDocuments({ status: 'completed' });
    const totalProjects = await Project.countDocuments();

    const metrics = {
      ongoingProjects,
      completedProjects,
      totalProjects,
    };

    res.status(200).json(metrics);
  } catch (error) {
    console.error('Error fetching project metrics:', error);
    res.status(500).json({ 
      message: 'Error fetching project metrics', 
      error: error.message 
    });
  }
});

// Get Project Details by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid project ID format' });
    }

    const project = await Project.findById(id).populate('clientId', 'name email phone');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.status(200).json({
      project: {
        id: project._id,
        name: project.projectName,
        location: project.location,
        startDate: project.startingDate,
        deadline: project.deadline,
        projectType: project.typeOfConstruction,
        status: project.status,
        projectCost: project.cost,
        divisions: project.divisions,
        totalLandArea: project.totalLandArea,
        imageUrl: project.imageUrl,
        totalLaborCost: project.totalLaborCost,
        totalMaterialCost: project.totalMaterialCost,
        grandProjectCost: project.grandProjectCost,
        user: {
          name: project.clientId?.name,
          email: project.clientId?.email,
          phone: project.clientId?.phone,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching project details:', error);
    res.status(500).json({ 
      message: 'Error fetching project details', 
      error: error.message 
    });
  }
});

// Update Project Status - FIXED VERSION
// Update Project Status - ENHANCED DEBUG VERSION
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    console.log('🔧 STATUS UPDATE: Received request');
    console.log('🔧 Headers:', req.headers);
    console.log('🔧 Project ID from params:', id);
    console.log('🔧 Request body:', req.body);
    console.log('🔧 Status value:', status);
    console.log('🔧 Status type:', typeof status);

    // Validate project ID format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('❌ Invalid project ID format:', id);
      return res.status(400).json({ 
        success: false,
        message: 'Invalid project ID format',
        receivedId: id
      });
    }

    // Validate that status exists
    if (!status) {
      console.log('❌ Status field missing');
      return res.status(400).json({ 
        success: false,
        message: 'Status field is required' 
      });
    }

    // Convert to string and trim
    const statusStr = String(status).trim().toLowerCase();
    console.log('🔧 Processed status:', statusStr);

    // Validate status value
    const allowedStatuses = ['ongoing', 'completed', 'pending'];
    if (!allowedStatuses.includes(statusStr)) {
      console.log('❌ Invalid status value:', statusStr);
      return res.status(400).json({ 
        success: false,
        message: `Invalid status value. Must be one of: ${allowedStatuses.join(', ')}`,
        received: status,
        allowed: allowedStatuses
      });
    }

    console.log('🔧 Searching for project in database...');
    
    // Find the project with detailed logging
    const project = await Project.findById(id);
    console.log('🔧 Database query result:', project);
    
    if (!project) {
      console.log('❌ Project not found in database');
      
      // Let's check what projects exist in the database
      const allProjects = await Project.find({}, '_id projectName');
      console.log('🔧 All projects in database:', allProjects);
      
      return res.status(404).json({ 
        success: false,
        message: `Project not found with ID: ${id}`,
        availableProjects: allProjects.map(p => ({ id: p._id, name: p.projectName }))
      });
    }

    console.log('🔧 Found project:', {
      id: project._id,
      name: project.projectName,
      currentStatus: project.status
    });

    // Update the project status
    project.status = statusStr;
    
    console.log('🔧 Saving updated project...');
    
    // Save the project
    const updatedProject = await project.save();
    
    console.log('✅ STATUS UPDATE: Success!');
    console.log('✅ Project updated from', project.status, 'to', updatedProject.status);

    res.status(200).json({
      success: true,
      message: `Project status updated to ${statusStr} successfully`,
      project: {
        _id: updatedProject._id,
        projectName: updatedProject.projectName,
        status: updatedProject.status
      }
    });

  } catch (error) {
    console.error('❌ STATUS UPDATE: Error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }
    
    // Handle cast errors (invalid ID)
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error while updating project status',
      error: error.message
    });
  }
});

// Update a Project with Local Image Upload
router.patch('/:id', authenticateToken, upload.single('projectImage'), async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      projectName, 
      location, 
      cost, 
      startingDate, 
      deadline, 
      totalLandArea, 
      typeOfConstruction, 
      divisions, 
      email 
    } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Find client if email is provided
    let client = project.clientId;
    if (email && email !== project.clientId?.email) {
      client = await User.findOne({ email });
      if (!client) {
        return res.status(404).json({ message: 'Client not found with this email' });
      }
    }

    // Update project fields
    if (projectName) project.projectName = projectName;
    if (location) project.location = location;
    if (cost) project.cost = parseFloat(cost);
    if (startingDate) project.startingDate = new Date(startingDate);
    if (deadline) project.deadline = new Date(deadline);
    if (totalLandArea) project.totalLandArea = totalLandArea;
    if (typeOfConstruction) project.typeOfConstruction = typeOfConstruction;
    if (divisions) {
      try {
        project.divisions = JSON.parse(divisions);
      } catch (error) {
        project.divisions = [];
      }
    }
    if (client) project.clientId = client._id;

    // Handle image update
    if (req.file) {
      // Delete old image file if exists
      if (project.imageUrl && project.imageUrl.startsWith('/uploads/')) {
        const oldFilePath = path.join(__dirname, '..', project.imageUrl);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      project.imageUrl = '/uploads/' + req.file.filename;
    }

    const updatedProject = await project.save();
    
    res.status(200).json({ 
      message: 'Project updated successfully', 
      project: updatedProject 
    });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ 
      message: 'Error updating project', 
      error: error.message 
    });
  }
});

// Delete a Project with Local File Cleanup
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByIdAndDelete(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Delete local project image if exists
    if (project.imageUrl && project.imageUrl.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', project.imageUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Remove project reference from client
    await User.updateOne(
      { _id: project.clientId },
      { $pull: { projects: id } }
    );

    // Delete related documents
    await Labor.deleteMany({ projectId: id });
    await Material.deleteMany({ projectId: id });
    await Progress.deleteMany({ projectId: id });

    res.status(200).json({ 
      message: 'Project and all associated data deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ 
      message: 'Error deleting project', 
      error: error.message 
    });
  }
});
// Check project IDs in database
const checkProjectIds = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login first');
      return;
    }

    console.log('🔍 Checking all project IDs...');
    
    const response = await axios.get(URL + '/projects', {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const projectsFromServer = Array.isArray(response.data) ? response.data : response.data.projects;
    
    console.log('📋 Projects from server:', projectsFromServer.map(p => ({
      id: p._id,
      name: p.projectName,
      status: p.status
    })));

    // Compare with local state
    console.log('📋 Projects in local state:', projects.map(p => ({
      id: p._id,
      name: p.projectName,
      status: p.status
    })));

    alert('✅ Project ID check complete. Check console for details.');
    
  } catch (error) {
    console.error('❌ Error checking project IDs:', error);
    alert('❌ Failed to check project IDs. Check console.');
  }
};

module.exports = router;