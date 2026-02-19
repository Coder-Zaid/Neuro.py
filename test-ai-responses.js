// Simple test script to verify AI responses are complete and end with questions

const testMessages = [
  "I'm feeling overwhelmed with work lately",
  "I have too many thoughts racing through my mind", 
  "I'm not sure how to handle this situation"
];

async function testAIResponses() {
  console.log('🧪 Testing AI Responses...\n');
  
  // First create a test session
  const sessionResponse = await fetch('http://localhost:8787/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Test Session',
      sessionId: 'test-session'
    })
  });
  
  if (!sessionResponse.ok) {
    console.error('❌ Failed to create test session');
    return;
  }
  
  console.log('✅ Test session created');
  
  for (let i = 0; i < testMessages.length; i++) {
    const message = testMessages[i];
    console.log(`\n🔄 Test ${i + 1}: "${message}"`);
    console.log('─'.repeat(50));
    
    try {
      const response = await fetch('http://localhost:8787/api/chat/test-session/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message,
          userMessage: {
            id: `test-${Date.now()}-${i}`,
            role: 'user',
            content: message,
            timestamp: Date.now()
          }
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        const aiResponse = data.data?.assistantMessage?.content || data.data?.message || 'No response';
        
        console.log('🤖 AI Response:');
        console.log(aiResponse);
        
        // Analyze response
        const analysis = analyzeResponse(aiResponse);
        console.log('\n📊 Analysis:');
        Object.entries(analysis).forEach(([key, value]) => {
          console.log(`  ${key}: ${value}`);
        });
        
      } else {
        console.error(`❌ Failed (${response.status}): ${response.statusText}`);
      }
      
    } catch (error) {
      console.error('❌ Error:', error.message);
    }
    
    // Wait between tests
    if (i < testMessages.length - 1) {
      console.log('\n⏳ Waiting 3 seconds...');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
}

function analyzeResponse(response) {
  const trimmed = response.trim();
  const endsWithQuestion = trimmed.endsWith('?');
  const length = trimmed.length;
  const wordCount = trimmed.split(/\s+/).length;
  
  // Check for truncation indicators
  const truncationIndicators = [
    trimmed.endsWith('...'),
    trimmed.endsWith('..'),
    trimmed.includes('\n\n\n'), // excessive newlines
    wordCount < 10 // too short
  ];
  
  const isTruncated = truncationIndicators.some(indicator => indicator);
  
  // Check for therapeutic elements
  const hasEmpathy = /\b(hear|understand|feel|sense|appreciate|recognize)\b/i.test(response);
  const hasGuidance = /\b(step|approach|focus|try|consider|suggest)\b/i.test(response);
  const hasSupport = /\b(here|support|help|together|with you)\b/i.test(response);
  
  return {
    'Length': `${length} chars`,
    'Words': wordCount,
    'Ends with question': endsWithQuestion ? '✅' : '⚠️',
    'Complete': isTruncated ? '❌ Truncated' : '✅ Complete',
    'Has empathy': hasEmpathy ? '✅' : '⚠️',
    'Has guidance': hasGuidance ? '✅' : '⚠️',
    'Has support': hasSupport ? '✅' : '⚠️',
    'Overall quality': (endsWithQuestion && !isTruncated && hasEmpathy) ? '🎉 Excellent' : '⚠️ Needs improvement'
  };
}

// Run the test
testAIResponses().then(() => {
  console.log('\n🎉 AI Response Testing Complete!');
}).catch(console.error);
