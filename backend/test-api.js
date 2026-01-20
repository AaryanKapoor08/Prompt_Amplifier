// Quick API test script
// Run: node test-api.js

async function testEnhanceAPI() {
    console.log('🧪 Testing /api/enhance endpoint...\n');
  
    const testPrompts = [
      'write code to sort array',
      'explain quantum physics',
      'create landing page',
    ];
  
    for (const prompt of testPrompts) {
      console.log(`📝 Testing: "${prompt}"`);
      
      try {
        const response = await fetch('http://localhost:3000/api/enhance', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prompt })
        });
  
        const data = await response.json();
        
        if (data.success) {
          console.log('✅ Success!');
          console.log('📄 Original:', data.original);
          console.log('✨ Enhanced:', data.enhanced.substring(0, 150) + '...');
          console.log('💾 Cached:', data.cached);
          console.log('⏱️  Model:', data.model);
          console.log('---\n');
        } else {
          console.log('❌ Failed:', data.error);
          console.log('---\n');
        }
      } catch (error) {
        console.error('❌ Request failed:', error.message);
        console.log('💡 Make sure backend is running: npm run dev');
        console.log('---\n');
      }
  
      // Wait 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  
    console.log('✅ Test complete!');
  }
  
  // Run tests
  testEnhanceAPI();