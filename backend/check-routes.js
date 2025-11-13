// check-routes-simple.js
const app = require('./index');

console.log('🔍 Checking if materials route is registered...\n');

// Check if materials route exists by looking at the imports and app.use
console.log('Checking index.js structure...');

// This will show us if the route is properly registered
try {
  const fs = require('fs');
  const indexContent = fs.readFileSync('./index.js', 'utf8');
  
  console.log('📋 Looking for materials route registration:');
  
  if (indexContent.includes("require('./routes/materials')")) {
    console.log('✅ Materials route import found');
  } else {
    console.log('❌ Materials route import NOT found');
  }
  
  if (indexContent.includes("app.use('/api/materials'")) {
    console.log('✅ Materials route registration found');
  } else {
    console.log('❌ Materials route registration NOT found');
  }
  
  console.log('\n📋 All route imports found:');
  const routeImports = indexContent.match(/require\('\.\/routes\/\w+'\)/g);
  if (routeImports) {
    routeImports.forEach(imp => console.log(`- ${imp}`));
  }
  
  console.log('\n📋 All route registrations found:');
  const routeRegistrations = indexContent.match(/app\.use\('\/api\/\w+'[^)]+\)/g);
  if (routeRegistrations) {
    routeRegistrations.forEach(reg => console.log(`- ${reg}`));
  }
  
} catch (error) {
  console.error('Error reading index.js:', error);
}