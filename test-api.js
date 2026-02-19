const testAPI = async () => {
  try {
    // Create a new session
    console.log('Creating a new session...');
    const sessionResponse = await fetch('http://localhost:3017/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Session' })
    });
    
    console.log('Session response status:', sessionResponse.status);
    const sessionText = await sessionResponse.text();
    console.log('Session response text:', sessionText);
    
    // Try to parse as JSON
    let sessionData;
    try {
      sessionData = JSON.parse(sessionText);
      console.log('Session created:', sessionData);
    } catch (parseError) {
      console.error('Failed to parse session response as JSON');
      return;
    }
    
    if (!sessionData.success) {
      console.error('Failed to create session');
      return;
    }
    
    const { sessionId } = sessionData.data;
    
    // Send a message to the chat
    console.log('\nSending a test message...');
    const chatResponse = await fetch(`http://localhost:3017/api/chat/${sessionId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello, how are you?' })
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