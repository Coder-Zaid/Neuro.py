// Simple test to see if we can get any debugging output
async function testDebug() {
  try {
    const sessionId = 'test-' + Date.now();
    const baseUrl = `http://127.0.0.1:8787/api/chat/${sessionId}`;
    
    // Test a simple endpoint
    console.log('Testing GET /messages endpoint...');
    const response = await fetch(`${baseUrl}/messages`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Success:', data);
    } else {
      console.log('Error status:', response.status);
      const errorText = await response.text();
      console.log('Error text:', errorText);
    }
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testDebug();