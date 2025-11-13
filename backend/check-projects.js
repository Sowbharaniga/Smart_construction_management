// check-projects.js
const mongoose = require('mongoose');
const Project = require('./models/project');

async function checkProjects() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/construction_management');
    
    const projects = await Project.find({});
    console.log('📋 Projects in database:');
    projects.forEach(project => {
      console.log(` - ${project.projectName}: ${project._id}`);
    });
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkProjects();