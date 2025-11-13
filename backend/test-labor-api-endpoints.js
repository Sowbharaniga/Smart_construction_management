const mongoose = require('mongoose');
const request = require('supertest');

async function testLaborEndpoints() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/construction_management');
    console.log('✅ Connected to MongoDB\n');

    const app = require('./index'); // Your main server file
    const Project = require('./models/project');
    
    // First, let's find a real project ID from your database
    const project = await Project.findOne();
    if (!project) {
      console.log('❌ No projects found in database. Please create a project first.');
      process.exit(1);
    }

    const projectId = project._id;
    console.log('📋 Testing with project:', project.projectName, `(${projectId})`);

    // Test 1: Get labor records for project
    console.log('\n1. Testing GET /api/labor/project/:projectId');
    const getResponse = await request(app)
      .get(`/api/labor/project/${projectId}`)
      .set('Authorization', 'Bearer test-token'); // You might need a real token
    
    console.log('   Status:', getResponse.status);
    console.log('   Response:', getResponse.body);

    // Test 2: Create a labor record
    console.log('\n2. Testing POST /api/labor');
    const laborData = {
      projectId: projectId.toString(),
      laborType: 'Mason',
      numberOfWorkers: 3,
      date: new Date().toISOString(),
      rate: 800,
      description: 'API test labor record'
    };

    const postResponse = await request(app)
      .post('/api/labor')
      .set('Authorization', 'Bearer test-token')
      .send(laborData);
    
    console.log('   Status:', postResponse.status);
    console.log('   Response:', postResponse.body);

    if (postResponse.body.success && postResponse.body.labor) {
      const laborId = postResponse.body.labor._id;
      
      // Test 3: Update the labor record
      console.log('\n3. Testing PUT /api/labor/:id');
      const updateResponse = await request(app)
        .put(`/api/labor/${laborId}`)
        .set('Authorization', 'Bearer test-token')
        .send({
          laborType: 'Mason',
          numberOfWorkers: 4, // Changed from 3 to 4
          date: new Date().toISOString(),
          rate: 800,
          description: 'Updated API test labor record'
        });
      
      console.log('   Status:', updateResponse.status);
      console.log('   Response:', updateResponse.body);

      // Test 4: Delete the labor record
      console.log('\n4. Testing DELETE /api/labor/:id');
      const deleteResponse = await request(app)
        .delete(`/api/labor/${laborId}`)
        .set('Authorization', 'Bearer test-token');
      
      console.log('   Status:', deleteResponse.status);
      console.log('   Response:', deleteResponse.body);
    }

    await mongoose.connection.close();
    console.log('\n✅ All API endpoint tests completed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// If supertest is not installed, install it first: npm install supertest
testLaborEndpoints();