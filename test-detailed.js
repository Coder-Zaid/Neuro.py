// More detailed test script to check what's happening
async function testBackend() {
  try {
    // Generate a test session ID
    const sessionId = 'test-' + Date.now();
    const baseUrl = `http://127.0.0.1:8787/api/chat/${sessionId}`;
    
    console.log('Testing backend at:', baseUrl);
    
    // First, let's test if we can get messages (to initialize the session)
    console.log('\n1. Testing GET /messages endpoint...');
    const getResponse = await fetch(`${baseUrl}/messages`);
    console.log('GET Response status:', getResponse.status);
    
    if (getResponse.ok) {
      const getData = await getResponse.json();
      console.log('GET Response data:', JSON.stringify(getData, null, 2));
    } else {
      const errorText = await getResponse.text();
      console.log('GET Error response:', errorText);
    }
    
    // Now test sending a message with the correct model
    console.log('\n2. Testing POST /chat endpoint with correct model...');
    const postResponse = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        message: 'Hello, this is a test message',
        model: 'deepseek/deepseek-chat-v3.1:free'  // Always specify the correct model
      }),
    });
    
    console.log('POST Response status:', postResponse.status);
    console.log('POST Response headers:', [...postResponse.headers.entries()]);
    
    if (postResponse.ok) {
      const postData = await postResponse.json();
      console.log('POST Success response:', JSON.stringify(postData, null, 2));
    } else {
      const errorText = await postResponse.text();
      console.log('POST Error response:', errorText);
    }
    
    // Finally, test getting messages again
    console.log('\n3. Testing GET /messages endpoint after sending message...');
    const getResponse2 = await fetch(`${baseUrl}/messages`);
    console.log('GET2 Response status:', getResponse2.status);
    
    if (getResponse2.ok) {
      const getData2 = await getResponse2.json();
      console.log('GET2 Response data:', JSON.stringify(getData2, null, 2));
    } else {
      const errorText = await getResponse2.text();
      console.log('GET2 Error response:', errorText);
    }
    
  } catch (error) {
    console.error('Test failed with error:', error);
  }
}

testBackend();