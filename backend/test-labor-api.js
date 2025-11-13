const mongoose = require('mongoose');
const Labor = require('./models/labor');

async function testLaborAPI() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/construction_management');
    console.log('✅ Connected to MongoDB');

    // Test if we can find labor records
    const laborRecords = await Labor.find({});
    console.log('✅ Labor records in DB:', laborRecords.length);

    // Test creating a labor record - FIXED: include totalWage calculation
    const testLabor = new Labor({
      projectId: new mongoose.Types.ObjectId(),
      laborType: 'Mason',
      numberOfWorkers: 5,
      date: new Date(),
      rate: 800,
      description: 'Test labor record'
    });
    
    // Manually calculate totalWage for the test
    testLabor.totalWage = testLabor.rate * testLabor.numberOfWorkers;
    
    await testLabor.save();
    console.log('✅ Test labor record created successfully');
    console.log('📊 Record details:', {
      laborType: testLabor.laborType,
      workers: testLabor.numberOfWorkers,
      rate: testLabor.rate,
      totalWage: testLabor.totalWage
    });
    
    // Clean up - delete the test record
    await Labor.findByIdAndDelete(testLabor._id);
    console.log('✅ Test record cleaned up');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testLaborAPI();