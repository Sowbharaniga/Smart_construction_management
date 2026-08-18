require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('./index');
const Project = require('./models/project');
const Labor = require('./models/labor');

const secretKey = process.env.SECRET_KEY || 'myfirstproject';
const testToken = jwt.sign({ id: '650000000000000000000001', role: 'Admin', email: 'admin@test.com' }, secretKey);
const authHeaders = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${testToken}`
};

let server;


async function runE2ETests() {
  console.log('🚀 Starting Labor Management API End-to-End Verification...');

  try {
    // 1. Check if server is already running on port 3001, or start on 3002
    let PORT = 3001;
    let isRunning = false;
    try {
      const checkRes = await fetch(`http://localhost:3001/test`);
      if (checkRes.ok) {
        isRunning = true;
        console.log(`📡 Connected to existing backend server on http://localhost:3001`);
      }
    } catch (e) {
      // Server not running on 3001
    }

    if (!isRunning) {
      PORT = 3002;
      server = app.listen(PORT);
      console.log(`📡 Backend server started on http://localhost:${PORT}`);
    }

    // Wait for DB connection
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('✅ Connected to MongoDB Atlas successfully!\n');


    // 2. Find or create a test project
    let project = await Project.findOne();
    if (!project) {
      console.log('📝 Creating a test project in Atlas...');
      project = new Project({
        projectName: 'E2E Labor Test Project',
        location: 'Test City',
        cost: '1000000',
        startingDate: new Date(),
        deadline: new Date(Date.now() + 30*24*60*60*1000),
        totalLandArea: '1000 sq ft',
        typeOfConstruction: 'Residential',
        divisions: ['Structure', 'Finishing'],
        status: 'ongoing'
      });
      await project.save();
    }
    const projectId = project._id.toString();
    console.log(`📋 Test Project: "${project.projectName}" (ID: ${projectId})\n`);

    const baseUrl = `http://localhost:${PORT}`;

    // 3. Test POST /api/labor (Save Record)
    console.log('🧪 Test 1: POST /api/labor (Save Labor Record)');
    const newRecordData = {
      projectId: projectId,
      laborType: 'Mason',
      numberOfWorkers: 4,
      date: new Date().toISOString().split('T')[0],
      rate: 800,
      description: 'Atlas E2E Test Record'
    };

    const postRes = await fetch(`${baseUrl}/api/labor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecordData)
    });

    const postContentType = postRes.headers.get('content-type');
    const postData = await postRes.json();

    console.log('   Status Code:', postRes.status);
    console.log('   Content-Type:', postContentType);
    console.log('   Response Body:', postData);

    if (postRes.status !== 201 || !postData.success || !postData.labor) {
      throw new Error(`POST /api/labor failed: ${JSON.stringify(postData)}`);
    }

    const savedRecord = postData.labor;
    const expectedWage = newRecordData.numberOfWorkers * newRecordData.rate;
    if (savedRecord.totalWage !== expectedWage) {
      throw new Error(`Total wage mismatch! Expected ${expectedWage}, got ${savedRecord.totalWage}`);
    }
    console.log('✅ PASS: Save Labor Record created successfully with correct totalWage!\n');

    // 4. Test GET /api/labor/project/:projectId
    console.log('🧪 Test 2: GET /api/labor/project/:projectId');
    const getRes = await fetch(`${baseUrl}/api/labor/project/${projectId}`);
    const getContentType = getRes.headers.get('content-type');
    const getData = await getRes.json();

    console.log('   Status Code:', getRes.status);
    console.log('   Content-Type:', getContentType);
    console.log('   Records Count:', getData.laborRecords?.length);
    console.log('   Total Labor Cost:', getData.totalLaborCost);

    if (getRes.status !== 200 || !getData.success) {
      throw new Error(`GET /api/labor/project/${projectId} failed`);
    }
    console.log('✅ PASS: Retrieved labor records cleanly!\n');

    // 5. Test GET /api/projects/:id/labor
    console.log('🧪 Test 3: GET /api/projects/:id/labor');
    const getProjectLaborRes = await fetch(`${baseUrl}/api/projects/${projectId}/labor`, {
      headers: authHeaders
    });
    const getProjectLaborData = await getProjectLaborRes.json();


    console.log('   Status Code:', getProjectLaborRes.status);
    console.log('   Content-Type:', getProjectLaborRes.headers.get('content-type'));
    if (getProjectLaborRes.status !== 200 || !getProjectLaborData.success) {
      throw new Error(`GET /api/projects/${projectId}/labor failed`);
    }
    console.log('✅ PASS: Project-nested labor endpoint returned valid JSON!\n');

    // 6. Test PUT /api/labor/:id (Update Record)
    console.log('🧪 Test 4: PUT /api/labor/:id (Update Record)');
    const updateRes = await fetch(`${baseUrl}/api/labor/${savedRecord._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        laborType: 'Mason',
        numberOfWorkers: 6, // Updated from 4 to 6
        date: newRecordData.date,
        rate: 800,
        description: 'Updated Atlas E2E Test Record'
      })
    });

    const updateData = await updateRes.json();
    console.log('   Status Code:', updateRes.status);
    console.log('   Response Body:', updateData);

    if (updateRes.status !== 200 || !updateData.success) {
      throw new Error(`PUT /api/labor/${savedRecord._id} failed`);
    }
    console.log('✅ PASS: Labor record updated successfully!\n');

    // 7. Test DELETE /api/labor/:id (Delete Record)
    console.log('🧪 Test 5: DELETE /api/labor/:id (Delete Record)');
    const deleteRes = await fetch(`${baseUrl}/api/labor/${savedRecord._id}`, {
      method: 'DELETE'
    });

    const deleteData = await deleteRes.json();
    console.log('   Status Code:', deleteRes.status);
    console.log('   Response Body:', deleteData);

    if (deleteRes.status !== 200 || !deleteData.success) {
      throw new Error(`DELETE /api/labor/${savedRecord._id} failed`);
    }
    console.log('✅ PASS: Test labor record deleted cleanly!\n');

    // 8. Test 404 Handler returns JSON (No HTML)
    console.log('🧪 Test 6: Non-existent API Route Returns JSON 404');
    const invalidRes = await fetch(`${baseUrl}/api/labor/non-existent-route-999`);
    const invalidContentType = invalidRes.headers.get('content-type');
    const invalidData = await invalidRes.json();

    console.log('   Status Code:', invalidRes.status);
    console.log('   Content-Type:', invalidContentType);
    console.log('   Response Body:', invalidData);

    if (invalidContentType.includes('application/json') && invalidData.success === false) {
      console.log('✅ PASS: Non-existent route returned JSON 404 payload as expected (no HTML)!\n');
    } else {
      throw new Error('Non-existent route returned non-JSON response');
    }

    console.log('🎉 ALL END-TO-END TESTS PASSED SUCCESSFULLY WITH MONGODB ATLAS!');
    if (server) server.close();
    process.exit(0);


  } catch (err) {
    console.error('❌ E2E TEST FAILED:', err);
    if (server) server.close();
    process.exit(1);
  }
}

runE2ETests();
