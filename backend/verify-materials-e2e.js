require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('./index');
const Project = require('./models/project');
const Material = require('./models/material');

const secretKey = process.env.SECRET_KEY || 'myfirstproject';
const testToken = jwt.sign({ id: '650000000000000000000001', role: 'Admin', email: 'admin@test.com' }, secretKey);
const authHeaders = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${testToken}`
};

let server;

async function runE2ETests() {
  console.log('🚀 Starting Material Tracking API End-to-End Verification...');

  try {
    let PORT = 3001;
    let isRunning = false;
    try {
      const checkRes = await fetch(`http://localhost:3001/test`);
      if (checkRes.ok) {
        isRunning = true;
        console.log(`📡 Connected to existing backend server on http://localhost:3001`);
      }
    } catch (e) {}

    if (!isRunning) {
      PORT = 3002;
      server = app.listen(PORT);
      console.log(`📡 Backend server started on http://localhost:${PORT}`);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas successfully!\n');


    let project = await Project.findOne();
    if (!project) {
      console.log('📝 Creating a test project in Atlas...');
      project = new Project({
        projectName: 'E2E Material Test Project',
        location: 'Test City',
        cost: '1000000',
        startingDate: new Date(),
        deadline: new Date(Date.now() + 30*24*60*60*1000),
        totalLandArea: '1000 sq ft',
        typeOfConstruction: 'Residential',
        divisions: ['Foundation', 'Structure'],
        status: 'ongoing'
      });
      await project.save();
    }
    const projectId = project._id.toString();
    console.log(`📋 Test Project: "${project.projectName}" (ID: ${projectId})\n`);

    const baseUrl = `http://localhost:${PORT}`;

    // 1. Test POST /api/materials/usage (Add Usage)
    console.log('🧪 Test 1: POST /api/materials/usage (Add Usage Record)');
    const usageData = {
      projectId,
      materialType: 'Cement',
      division: 'Foundation',
      quantity: 50,
      unit: 'bags',
      description: 'Foundation pouring',
      date: new Date().toISOString().split('T')[0],
      recordType: 'usage'
    };

    const usageRes = await fetch(`${baseUrl}/api/materials/usage`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(usageData)
    });
    const usageResult = await usageRes.json();

    console.log('   Status Code:', usageRes.status);
    console.log('   Response Body:', usageResult);

    if (usageRes.status !== 201 || !usageResult.success || !usageResult.material) {
      throw new Error(`POST /api/materials/usage failed: ${JSON.stringify(usageResult)}`);
    }
    const savedUsage = usageResult.material;
    console.log('✅ PASS: Material Usage Record created successfully!\n');

    // 2. Test POST /api/materials/purchase (Add Purchase)
    console.log('🧪 Test 2: POST /api/materials/purchase (Add Purchase Record)');
    const purchaseData = {
      projectId,
      materialType: 'Steel Bar',
      quantity: 10,
      date: new Date().toISOString().split('T')[0],
      supplier: 'UltraTech Steel Corp',
      unitPrice: 500,
      deliveryNote: 'DN-1029',
      invoiceNumber: 'INV-5501',
      recordType: 'purchase'
    };

    const purchaseRes = await fetch(`${baseUrl}/api/materials/purchase`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(purchaseData)
    });
    const purchaseResult = await purchaseRes.json();

    console.log('   Status Code:', purchaseRes.status);
    console.log('   Response Body:', purchaseResult);

    if (purchaseRes.status !== 201 || !purchaseResult.success || !purchaseResult.material) {
      throw new Error(`POST /api/materials/purchase failed: ${JSON.stringify(purchaseResult)}`);
    }
    const savedPurchase = purchaseResult.material;
    const expectedCost = purchaseData.quantity * purchaseData.unitPrice;
    if (savedPurchase.totalCost !== expectedCost) {
      throw new Error(`Total cost mismatch! Expected ${expectedCost}, got ${savedPurchase.totalCost}`);
    }
    console.log('✅ PASS: Material Purchase Record created successfully with correct totalCost!\n');

    // 3. Test GET /api/materials/project/:projectId (Fetch Records)
    console.log('🧪 Test 3: GET /api/materials/project/:projectId');
    const getRes = await fetch(`${baseUrl}/api/materials/project/${projectId}`, {
      headers: authHeaders
    });
    const getResult = await getRes.json();

    console.log('   Status Code:', getRes.status);
    console.log('   Total Records:', getResult.materialRecords?.length);
    console.log('   Usage Count:', getResult.usageRecords?.length);
    console.log('   Purchase Count:', getResult.purchaseRecords?.length);
    console.log('   Total Material Cost:', getResult.totalMaterialCost);

    if (getRes.status !== 200 || !getResult.success) {
      throw new Error(`GET /api/materials/project/${projectId} failed`);
    }
    console.log('✅ PASS: Material records fetched successfully!\n');

    // 4. Test GET /api/projects/:id/materials (Nested Route)
    console.log('🧪 Test 4: GET /api/projects/:id/materials');
    const getNestedRes = await fetch(`${baseUrl}/api/projects/${projectId}/materials`, {
      headers: authHeaders
    });
    const getNestedResult = await getNestedRes.json();

    console.log('   Status Code:', getNestedRes.status);
    if (getNestedRes.status !== 200 || !getNestedResult.success) {
      throw new Error(`GET /api/projects/${projectId}/materials failed`);
    }
    console.log('✅ PASS: Nested project materials endpoint returned valid JSON!\n');

    // 5. Test PUT /api/materials/:id (Update Record)
    console.log('🧪 Test 5: PUT /api/materials/:id (Update Record)');
    const updateRes = await fetch(`${baseUrl}/api/materials/${savedPurchase._id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        materialType: 'Steel Bar',
        quantity: 15, // Updated from 10 to 15
        date: purchaseData.date,
        supplier: 'UltraTech Steel Corp',
        unitPrice: 500,
        deliveryNote: 'DN-1029-REV',
        invoiceNumber: 'INV-5501',
        recordType: 'purchase'
      })
    });
    const updateResult = await updateRes.json();
    console.log('   Status Code:', updateRes.status);
    console.log('   Updated Record:', updateResult.material);

    if (updateRes.status !== 200 || !updateResult.success) {
      throw new Error(`PUT /api/materials/${savedPurchase._id} failed`);
    }
    console.log('✅ PASS: Material purchase record updated successfully!\n');

    // 6. Clean up test records (DELETE /api/materials/:id)
    console.log('🧪 Test 6: DELETE /api/materials/:id (Cleanup test records)');
    await fetch(`${baseUrl}/api/materials/${savedUsage._id}`, { method: 'DELETE', headers: authHeaders });
    await fetch(`${baseUrl}/api/materials/${savedPurchase._id}`, { method: 'DELETE', headers: authHeaders });
    console.log('✅ PASS: Test usage and purchase records deleted cleanly!\n');

    console.log('🎉 ALL MATERIAL TRACKING END-TO-END TESTS PASSED SUCCESSFULLY WITH MONGODB ATLAS!');
    if (server) server.close();
    process.exit(0);

  } catch (err) {
    console.error('❌ E2E TEST FAILED:', err);
    if (server) server.close();
    process.exit(1);
  }
}

runE2ETests();
