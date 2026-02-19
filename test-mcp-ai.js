import { mcpManager } from './worker/mcp-client.js';

// Test script to use MCP for testing AI responses
async function testAIResponses() {
  console.log('🧪 Testing AI Responses with MCP...');
  
  try {
    // Initialize MCP manager
    await mcpManager.initialize();
    console.log('✅ MCP Manager initialized');
    
    // Get available tools
    const tools = await mcpManager.getToolDefinitions();
    console.log('📋 Available MCP Tools:', tools.map(t => t.function.name));
    
    // Test the AI chat interface
    const testMessages = [
      "I'm feeling overwhelmed with work lately",
      "I have too many thoughts racing through my mind",
      "I'm not sure how to handle this situation"
    ];
    
    for (const message of testMessages) {
      console.log(`\n🔄 Testing message: "${message}"`);
      
      // Send message to local AI
      const response = await fetch('http://localhost:8787/api/chat/test-session/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          userMessage: {
            id: `test-${Date.now()}`,
            role: 'user',
            content: message,
            timestamp: Date.now()
          }
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ AI Response:', data.data?.assistantMessage?.content || data.data?.message);
        
        // Check if response ends with a question
        const aiResponse = data.data?.assistantMessage?.content || data.data?.message || '';
        const endsWithQuestion = aiResponse.trim().endsWith('?');
        console.log(endsWithQuestion ? '✅ Ends with question' : '⚠️ Does not end with question');
        
        // Check response length
        console.log(`📏 Response length: ${aiResponse.length} characters`);
        
      } else {
        console.error('❌ Failed to get AI response:', response.status, response.statusText);
      }
      
      // Wait a bit between tests
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    // Use browser automation to test the UI if available
    if (tools.some(t => t.function.name.includes('browser'))) {
      console.log('\n🌐 Testing UI with browser automation...');
      await testUIWithBrowser();
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

async function testUIWithBrowser() {
  try {
    // Navigate to the app
    await mcpManager.executeTool('browser_navigate', {
      url: 'http://localhost:3000'
    });
    
    // Take a screenshot
    await mcpManager.executeTool('browser_snapshot', {});
    
    console.log('✅ Browser test completed');
  } catch (error) {
    console.log('📝 Browser tools not available, skipping UI test');
  }
}

// Run the test
testAIResponses().then(() => {
  console.log('\n🎉 AI Response Testing Complete!');
}).catch(console.error);
