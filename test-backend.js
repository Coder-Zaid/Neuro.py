// Simple test script to check if the backend is working
async function testBackend() {
  try {
    // Generate a test session ID
    const sessionId = 'test-' + Date.now();
    const baseUrl = `http://127.0.0.1:8787/api/chat/${sessionId}`;
    
    console.log('Testing backend at:', baseUrl);
    
    // Test sending a message
    const response = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        message: 'Hello, this is a test message',
        model: 'deepseek/deepseek-chat-v3.1:free'
      }),
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', [...response.headers.entries()]);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Success response:', JSON.stringify(data, null, 2));
    } else {
      const errorText = await response.text();
      console.log('Error response:', errorText);
    }
  } catch (error) {
    console.error('Test failed with error:', error);
  }
}

testBackend();