// Test script to check available models on OpenRouter
async function testOpenRouterModels() {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer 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'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', [...response.headers.entries()]);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Success response - first 10 models:');
      // Print first 10 models to avoid too much output
      data.data.slice(0, 10).forEach(model => {
        console.log(`- ${model.id}: ${model.name}`);
      });
      
      // Check if Google models are available
      const googleModels = data.data.filter(model => model.id.includes('google') || model.id.includes('gemini'));
      console.log('\nGoogle/Gemini models:');
      googleModels.forEach(model => {
        console.log(`- ${model.id}: ${model.name}`);
      });
    } else {
      const errorText = await response.text();
      console.log('Error response:', errorText);
    }
  } catch (error) {
    console.error('Test failed with error:', error);
  }
}

testOpenRouterModels();