// Test script to check model initialization
async function testModelInit() {
  try {
    const sessionId = 'test-' + Date.now();
    const baseUrl = `http://127.0.0.1:8787/api/chat/${sessionId}`;
    
    // First, let's test if we can get messages (to initialize the session)
    console.log('1. Testing GET /messages endpoint...');
    const getResponse = await fetch(`${baseUrl}/messages`);
    console.log('GET Response status:', getResponse.status);
    
    if (getResponse.ok) {
      const getData = await getResponse.json();
      console.log('Initial model:', getData.data.model);
    } else {
      const errorText = await getResponse.text();
      console.log('GET Error response:', errorText);
    }
    
    // Now test updating the model
    console.log('\n2. Testing POST /model endpoint...');
    const modelResponse = await fetch(`${baseUrl}/model`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        model: 'google-ai-studio/gemini-2.0-flash'
      }),
    });
    
    console.log('Model update response status:', modelResponse.status);
    
    if (modelResponse.ok) {
      const modelData = await modelResponse.json();
      console.log('Updated model:', modelData.data.model);
    } else {
      const errorText = await modelResponse.text();
      console.log('Model update error response:', errorText);
    }
    
    // Finally, test getting messages again
    console.log('\n3. Testing GET /messages endpoint after model update...');
    const getResponse2 = await fetch(`${baseUrl}/messages`);
    console.log('GET2 Response status:', getResponse2.status);
    
    if (getResponse2.ok) {
      const getData2 = await getResponse2.json();
      console.log('Final model:', getData2.data.model);
    } else {
      const errorText = await getResponse2.text();
      console.log('GET2 Error response:', errorText);
    }
    
  } catch (error) {
    console.error('Test failed with error:', error);
  }
}

testModelInit();