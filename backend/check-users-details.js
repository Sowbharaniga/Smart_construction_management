// check-users-details.js
const mongoose = require('mongoose');
const User = require('./models/user');

async function checkUsersDetails() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/construction_management');
    
    console.log('🔍 Checking users collection...');
    
    const users = await User.find({});
    console.log(`📊 Total users found: ${users.length}`);
    
    if (users.length === 0) {
      console.log('❌ No users found in database');
    } else {
      users.forEach((user, index) => {
        console.log(`\n👤 User ${index + 1}:`);
        console.log(`   ID: ${user._id}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Password exists: ${user.password ? 'Yes' : 'No'}`);
        console.log(`   Password length: ${user.password ? user.password.length : 'N/A'}`);
        console.log(`   Created: ${user.createdAt}`);
      });
    }
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error checking users:', error);
  }
}

checkUsersDetails();