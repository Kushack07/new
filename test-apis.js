// Quick API test script
const testAPIs = async () => {
  const baseUrl = 'http://localhost:3000';
  
  console.log('🧪 Testing APIs...\n');
  
  // Test Chat API
  try {
    console.log('Testing Chat API...');
    const chatResponse = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello, test message' })
    });
    const chatData = await chatResponse.json();
    console.log('✅ Chat API:', chatResponse.ok ? 'Working' : 'Failed');
    if (chatData.response) console.log('   Response:', chatData.response.substring(0, 50) + '...');
  } catch (error) {
    console.log('❌ Chat API: Error -', error.message);
  }
  
  // Test AI Suggestion API
  try {
    console.log('\nTesting AI Suggestion API...');
    const suggestionResponse = await fetch(`${baseUrl}/api/ai-suggestion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        journalEntry: 'I had a great day today, feeling very positive!',
        mood: 'happy'
      })
    });
    const suggestionData = await suggestionResponse.json();
    console.log('✅ AI Suggestion API:', suggestionResponse.ok ? 'Working' : 'Failed');
    if (suggestionData.suggestion) console.log('   Suggestion:', suggestionData.suggestion.substring(0, 50) + '...');
  } catch (error) {
    console.log('❌ AI Suggestion API: Error -', error.message);
  }
  
  // Test Mood Forecast API
  try {
    console.log('\nTesting Mood Forecast API...');
    const forecastResponse = await fetch(`${baseUrl}/api/mood-forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        recentMoods: [
          { mood: 'happy', date: new Date().toISOString() },
          { mood: 'neutral', date: new Date(Date.now() - 86400000).toISOString() }
        ],
        preferences: {}
      })
    });
    const forecastData = await forecastResponse.json();
    console.log('✅ Mood Forecast API:', forecastResponse.ok ? 'Working' : 'Failed');
    if (forecastData.forecast) console.log('   Forecast:', forecastData.forecast.substring(0, 50) + '...');
  } catch (error) {
    console.log('❌ Mood Forecast API: Error -', error.message);
  }
  
  // Test System Health API
  try {
    console.log('\nTesting System Health API...');
    const healthResponse = await fetch(`${baseUrl}/api/system-health`);
    const healthData = await healthResponse.json();
    console.log('✅ System Health API:', healthResponse.ok ? 'Working' : 'Failed');
    console.log('   Overall Status:', healthData.status);
    console.log('   Working APIs:', healthData.summary?.workingAPIs || 'Unknown');
    console.log('   Ready for Deployment:', healthData.summary?.readyForDeployment ? 'Yes' : 'No');
  } catch (error) {
    console.log('❌ System Health API: Error -', error.message);
  }
  
  console.log('\n🎯 API Testing Complete!');
  console.log('\n📋 Next Steps:');
  console.log('1. Visit http://localhost:3000/health-check for detailed status');
  console.log('2. Test the main app features manually');
  console.log('3. If all green, ready for cloud deployment! 🚀');
};

// Run the tests
testAPIs().catch(console.error);
