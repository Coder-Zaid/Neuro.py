// Test script to check if we can make a direct API call through our chat handler
import OpenAI from 'openai';

async function testChatHandler() {
  try {
    const client = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: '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',
      timeout: 30 * 1000,
      maxRetries: 1,
      defaultHeaders: {
        "HTTP-Referer": "https://neuro.py.local",
        "X-Title": "Neuro.py"
      }
    });
    
    const completion = await client.chat.completions.create({
      model: 'google/gemma-2-9b-it:free',
      messages: [
        { role: 'user', content: 'Hello, this is a test message' }
      ],
      max_tokens: 2048,
      stream: false,
    });
    
    console.log('Success response:', JSON.stringify(completion, null, 2));
  } catch (error) {
    console.error('Test failed with error:', error);
  }
}

testChatHandler();