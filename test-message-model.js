// Test script to check message sending with specific model
async function testMessageModel() {
  try {
    // Use a completely new session ID to avoid cached state
    const sessionId = 'test-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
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
    
    // Now test sending a message with a specific model
    console.log('\n2. Testing POST /chat endpoint with specific model...');
    const chatResponse = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        message: 'Hello, this is a test message',
        model: 'google/gemma-2-9b-it:free'
      }),
    });
    
    console.log('Chat response status:', chatResponse.status);
    console.log('Chat response headers:', [...chatResponse.headers.entries()]);
    
    if (chatResponse.ok) {
      const chatData = await chatResponse.json();
      console.log('Chat success - final model:', chatData.data.model);
      console.log('Messages count:', chatData.data.messages.length);
      if (chatData.data.messages.length > 0) {
        console.log('Last message role:', chatData.data.messages[chatData.data.messages.length - 1].role);
        console.log('Last message content preview:', chatData.data.messages[chatData.data.messages.length - 1].content.substring(0, 100) + '...');
      }
    } else {
      const errorText = await chatResponse.text();
      console.log('Chat error response:', errorText);
    }
    
  } catch (error) {
    console.error('Test failed with error:', error);
  }
}

testMessageModel();