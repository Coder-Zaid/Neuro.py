const testAPI = async () => {
  try {
    // Test health endpoint
    console.log('Testing health endpoint...');
    const healthResponse = await fetch('http://localhost:8787/api/health');
    const healthData = await healthResponse.json();
    console.log('Health response:', healthData);

    // List sessions
    console.log('\nListing sessions...');
    const sessionsResponse = await fetch('http://localhost:8787/api/sessions');
    const sessionsData = await sessionsResponse.json();
    console.log('Sessions response:', sessionsData);

    // Create a new session
    console.log('\nCreating a new session...');
    const createResponse = await fetch('http://localhost:8787/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Session from Node.js' })
    });
    
    const createData = await createResponse.json();
    console.log('Create session response:', createData);
    
    if (!createData.success) {
      console.error('Failed to create session');
      return;
    }
    
    const { sessionId } = createData.data;
    console.log('Created session ID:', sessionId);
    
    // Update the model
    console.log('\nUpdating the model...');
    const modelResponse = await fetch(`http://localhost:8787/api/chat/${sessionId}/model`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        model: 'deepseek/deepseek-chat-v3.1:free'
      })
    });
    
    const modelData = await modelResponse.json();
    console.log('Model update response:', modelData);
    
    // Send a message to the chat
    console.log('\nSending a test message...');
    const chatResponse = await fetch(`http://localhost:8787/api/chat/${sessionId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        message: 'Hello, how are you?'
      })
    });
    
    console.log('Chat response status:', chatResponse.status);
    const chatText = await chatResponse.text();
    console.log('Chat response text:', chatText);
    
    // Try to parse as JSON
    try {
      const chatData = JSON.parse(chatText);
      console.log('Chat response:', chatData);
    } catch (parseError) {
      console.error('Failed to parse chat response as JSON');
    }
    
  } catch (error) {
    console.error('Error testing API:', error);
  }
};

testAPI();