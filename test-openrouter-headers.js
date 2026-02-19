// Test script to check if we can make a direct API call to OpenRouter with correct headers
async function testOpenRouterHeaders() {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer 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',
        'HTTP-Referer': 'https://neuro.py.local',
        'X-Title': 'Neuro.py'
      },
      body: JSON.stringify({
        model: 'google-ai-studio/gemini-2.0-flash', // Try the fallback model
        messages: [
          { role: 'user', content: 'Hello, this is a test message' }
        ],
        max_tokens: 2048
      })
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

testOpenRouterHeaders();