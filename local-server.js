import express from 'express';
import cors from 'cors';
import { randomUUID } from 'crypto';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = 8787;

// Enable detailed request logging
app.use((req, res, next) => {
  console.log(`\n=== REQUEST: ${req.method} ${req.path} ===`);
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  console.log('Body:', JSON.stringify(req.body, null, 2));
  console.log('==========================\n');
  next();
});

// In-memory storage
const sessions = new Map();
const chats = new Map();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  });
});

// List all sessions
app.get('/api/sessions', (req, res) => {
  const sessionList = Array.from(sessions.values());
  res.json({ success: true, data: sessionList });
});

// Clear all sessions
app.delete('/api/sessions', (req, res) => {
  const deletedCount = sessions.size;
  
  // Clear all sessions and their associated chats
  sessions.clear();
  chats.clear();
  
  console.log(`🗑️ Cleared all ${deletedCount} sessions`);
  
  res.json({ 
    success: true, 
    data: { deletedCount } 
  });
});

// Create new session
app.post('/api/sessions', (req, res) => {
  const { title, sessionId: providedSessionId, firstMessage } = req.body || {};
  const sessionId = providedSessionId || randomUUID();
  
  let sessionTitle = title;
  if (!sessionTitle) {
    const now = new Date();
    const dateTime = now.toLocaleString([], {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    if (firstMessage && firstMessage.trim()) {
      const cleanMessage = firstMessage.trim().replace(/\s+/g, ' ');
      const truncated = cleanMessage.length > 40 
        ? cleanMessage.slice(0, 37) + '...' 
        : cleanMessage;
      sessionTitle = `${truncated} • ${dateTime}`;
    } else {
      sessionTitle = `Chat ${dateTime}`;
    }
  }
  
  sessions.set(sessionId, {
    id: sessionId,
    title: sessionTitle,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  
  chats.set(sessionId, []);
  
  res.json({ 
    success: true, 
    data: { sessionId, title: sessionTitle }
  });
});

// Delete session
app.delete('/api/sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const deleted = sessions.delete(sessionId);
  chats.delete(sessionId);
  
  if (!deleted) {
    return res.status(404).json({ 
      success: false, 
      error: 'Session not found' 
    });
  }
  
  res.json({ success: true, data: { deleted: true } });
});

// Update session title
app.put('/api/sessions/:sessionId/title', (req, res) => {
  const { sessionId } = req.params;
  const { title } = req.body;
  
  const session = sessions.get(sessionId);
  if (!session) {
    return res.status(404).json({ 
      success: false, 
      error: 'Session not found' 
    });
  }
  
  session.title = title || session.title;
  session.updatedAt = new Date().toISOString();
  sessions.set(sessionId, session);
  
  res.json({ 
    success: true, 
    data: { 
      sessionId,
      title: session.title 
    } 
  });
});

// Get chat messages
app.get('/api/chat/:sessionId/messages', (req, res) => {
  const { sessionId } = req.params;
  const messages = chats.get(sessionId) || [];
  res.json({ success: true, data: { messages } });
});

// Send chat message
app.post('/api/chat/:sessionId/chat', async (req, res) => {
  const { sessionId } = req.params;
  const { message, userMessage } = req.body;
  
  console.log(`📨 Received chat request for session: ${sessionId}`);
  console.log(`📝 Message: ${message}`);
  console.log(`🗄️ Available sessions:`, Array.from(sessions.keys()));
  
  if (!sessions.has(sessionId)) {
    console.error(`❌ Session not found: ${sessionId}`);
    return res.status(404).json({ 
      success: false, 
      error: 'Session not found' 
    });
  }
  
  const messages = chats.get(sessionId) || [];
  
  // Add the user message from frontend (with its ID)
  if (userMessage) {
    messages.push(userMessage);
  }
  
  try {
    // Use local LLM server (supports both LM Studio and Ollama)
    let assistantMessage = "";
    const baseUrl = process.env.CF_AI_BASE_URL?.replace('/v1', '') || 'http://localhost:11434';
    const isOllama = baseUrl.includes('11434');
    let isDeepSeek = false; // Define isDeepSeek in the outer scope
    
    console.log(`🔌 Attempting to connect to local LLM at ${baseUrl} (${isOllama ? 'Ollama' : 'LM Studio'})`);
    
    // Prepare messages in the format expected by LM Studio
    // Make sure we have proper user/assistant alternation
    const formattedMessages = [];
    
    // Add system message if needed
    if (messages.length === 0 || messages[0].role !== 'system') {
      formattedMessages.push({
        role: 'system',
        content: 'You are a solution-focused therapeutic AI assistant. While being empathetic and understanding, your primary goal is to help users find practical solutions to their challenges. After acknowledging their feelings, guide them toward actionable steps and positive outcomes. Focus on their strengths and resources, and help them identify small, achievable actions they can take. Maintain a hopeful, encouraging tone while being realistic. When appropriate, suggest specific coping strategies, problem-solving techniques, or reframing perspectives. Always look for opportunities to help the user move forward in a positive direction. IMPORTANT: Always end your response with an open-ended question that encourages the user to share more about their situation, feelings, or thoughts. Examples: "What feels most challenging about this right now?", "How has this been affecting your daily life?", "What would make even a small difference for you today?", "Can you tell me more about what\'s on your mind?", "What support do you feel you need most right now?"'
      });
    }
    
    // Add existing messages
    for (const msg of messages) {
      // Ensure role is either 'user' or 'assistant'
      if (msg.role === 'user' || msg.role === 'assistant') {
        formattedMessages.push({
          role: msg.role,
          content: msg.content
        });
      }
    }
    
    // Only add the new user message if it's not already the last message
    if (formattedMessages.length === 0 || 
        formattedMessages[formattedMessages.length - 1].role !== 'user' ||
        formattedMessages[formattedMessages.length - 1].content !== message) {
      formattedMessages.push({
        role: 'user',
        content: message
      });
    }
    
    let apiEndpoint;
    let requestBody;
    
    if (isOllama) {
      // Ollama API format
      apiEndpoint = `${baseUrl}/api/chat`;
      requestBody = {
        model: 'mistral',  // Default Ollama model
        messages: formattedMessages,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 4000,  // Increased from 1000
          top_k: 40,
          top_p: 0.9,
          repeat_penalty: 1.1
        }
      };
    } else {
      // LM Studio API format (OpenAI-compatible)
      // Check if this is a DeepSeek model and adjust parameters accordingly
      // Improved detection to check for DeepSeek in various places
      isDeepSeek = baseUrl.includes('deepseek') || 
                  (process.env.CF_AI_BASE_URL && process.env.CF_AI_BASE_URL.includes('deepseek')) ||
                  formattedMessages.some(msg => msg.content && msg.content.toLowerCase().includes('deepseek')) ||
                  (process.env.CF_AI_BASE_URL && process.env.CF_AI_BASE_URL.includes('r1-distill'));
      
      // Prepare messages - handle system role for models that don't support it
      const processedMessages = [];
      let systemInstruction = '';
      
      // Extract system instruction if present
      for (const msg of formattedMessages) {
        if (msg.role === 'system') {
          systemInstruction = msg.content;
        } else {
          processedMessages.push(msg);
        }
      }
      
      // If we have a system instruction, prepend it to the first user message
      if (systemInstruction && processedMessages.length > 0 && processedMessages[0].role === 'user') {
        processedMessages[0] = {
          role: 'user',
          content: `Instructions: ${systemInstruction}\n\n${processedMessages[0].content}`
        };
      }
      
      apiEndpoint = `${baseUrl}/v1/chat/completions`;
      requestBody = {
        model: 'local-model',
        messages: processedMessages,
        temperature: 0.6,  // Slightly lower for Phi-3.5 to reduce randomness
        max_tokens: 2500,  // Optimal for Phi-3.5-mini (prevents rambling, maintains quality)
        stream: false,
        // Stop sequences for clean response termination
        stop: ['``', '\n\n'],
        top_p: 0.9,
        frequency_penalty: 0.0,
        presence_penalty: 0.0
      };
      
      // Add model-specific parameters
      if (isDeepSeek) {
        // DeepSeek-specific parameters
        requestBody.include_reasoning = false;
        requestBody.skip_special_tokens = false;
        requestBody.response_format = { type: "text" };
      } else {
        // General parameters that work well with Mistral and other models
        requestBody.repeat_penalty = 1.1;
      }
    }

    console.log('Sending to LLM:', JSON.stringify({
      messages: formattedMessages.map(m => ({
        role: m.role,
        content: m.content.substring(0, 50) + (m.content.length > 50 ? '...' : '')
      }))
    }, null, 2));

    let response;
    let retries = 3;
    let lastError;
    
    // Retry logic for failed requests
    while (retries > 0) {
      try {
        console.log(`🌐 Sending request to ${apiEndpoint} (${retries} retries left)`);
        response = await fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
          timeout: 60000 // 60 second timeout
        });
        lastError = null;
        break; // If request succeeds, exit the retry loop
      } catch (error) {
        lastError = error;
        retries--;
        if (retries === 0) break;
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * (4 - retries)));
      }
    }
    
    if (lastError) {
      console.error(`❌ All retries failed for ${isOllama ? 'Ollama' : 'LM Studio'}:`, lastError.message);
      throw new Error(`Failed to connect to ${isOllama ? 'Ollama' : 'LM Studio'} after multiple attempts: ${lastError.message}`);
    }
    
    const responseText = await response.text().catch(e => {
      console.error('Failed to read response text:', e);
      return '';
    });
    
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
      
      if (!response.ok) {
        console.error(`${isOllama ? 'Ollama' : 'LM Studio'} API error:`, {
          status: response.status,
          statusText: response.statusText,
          response: data || responseText
        });
        throw new Error(`LLM API error (${response.status}): ${data?.error?.message || data?.error || response.statusText || 'Unknown error'}`);
      }
      
      // Function to clean and format therapeutic responses
      const cleanTherapeuticResponse = (text) => {
        if (!text) return "I'm here to listen. How can I support you today?";
        
        // Remove any content between special markers or thinking patterns
        text = text
          .replace(/<think>[\s\S]*?<\/think>/g, '')  // Remove <think> blocks
          .replace(/\([^)]*?thinking[^)]*?\)/gi, '')  // Remove (thinking...) patterns
          .replace(/\[[^\]]*?thinking[^\]]*?\]/gi, '') // Remove [thinking...] patterns
          .replace(/^[^a-zA-Z0-9"']*(Okay, |So, |Let me think|I need to think|First, |Maybe, |Perhaps, |I should think|I could think|I wonder |I'm not sure |I guess |I feel like I need|I'm trying to figure|I'm having trouble with)/gim, '') // Remove explicit thinking starters
          .replace(/\s+/g, ' ') // Collapse multiple spaces
          .trim();
      
        // If we're left with a very short or empty response, provide a default
        if (text.length < 10) {
          return "I'm here to listen. Could you tell me more about what's on your mind?";
        }
      
        // Ensure the response starts with a capital letter and ends with proper punctuation
        text = text.charAt(0).toUpperCase() + text.slice(1);
        if (!/[.!?]$/.test(text)) {
          text += '.';
        }
      
        return text;
      };

      // Log the raw response for debugging
      console.log('Raw response data:', JSON.stringify(data, null, 2));
      
      // Extract and clean the assistant's message from LLM response
      // Handle various model formats including DeepSeek, Mistral, and others
      if (data.choices?.[0]?.message) {
        const messageObj = data.choices[0].message;
        console.log('Message object:', JSON.stringify(messageObj, null, 2));
        
        // Try to get the response text from different possible locations
        // Prioritize content, then reasoning_content (DeepSeek), then other fallbacks
        let responseText = '';
        if (messageObj.content && messageObj.content.trim() !== '') {
          responseText = messageObj.content;
        } else if (messageObj.reasoning_content && messageObj.reasoning_content.trim() !== '') {
          // If only reasoning_content is available (DeepSeek-specific), use it as a fallback
          responseText = messageObj.reasoning_content;
        } else if (messageObj.response && messageObj.response.trim() !== '') {
          responseText = messageObj.response;
        }
        
        console.log('Extracted response text:', responseText);
        assistantMessage = cleanTherapeuticResponse(responseText);
      } else if (data.message?.content) {
        // Handle Ollama response format
        assistantMessage = cleanTherapeuticResponse(data.message.content);
      } else if (data.response) {
        // Fallback for other formats
        assistantMessage = cleanTherapeuticResponse(data.response);
      } else if (typeof data === 'string') {
        // Handle raw string response
        assistantMessage = cleanTherapeuticResponse(data);
      } else {
        // If no valid response found in expected formats, use a default message
        console.log('Unexpected response format:', JSON.stringify(data, null, 2));
        assistantMessage = 'I want to be here for you. Could you share what you\'re feeling right now?';
      }

      // Ensure we have a valid message
      if (!assistantMessage || assistantMessage.trim() === '') {
        assistantMessage = 'I want to be here for you. Could you share what you\'re feeling right now?';
      }

      // Enhanced logging
      console.log('\n=== RESPONSE RECEIVED ===');
      console.log('Status:', response.status);
      console.log('Response Headers:', JSON.stringify(response.headers.raw(), null, 2));
      console.log('Response Data:', JSON.stringify(data, null, 2));
      console.log('Is DeepSeek Model:', isDeepSeek);
      console.log('Extracted Message:', assistantMessage);
      console.log('=========================\n');
      
      // Format response to match frontend expectations
      const assistantMsg = {
        id: randomUUID(),
        role: 'assistant',
        content: assistantMessage,
        timestamp: Date.now(),
      };
      
      // Add assistant message to chat history
      messages.push(assistantMsg);
      chats.set(sessionId, messages);
      
      // Update session timestamp
      const session = sessions.get(sessionId);
      if (session) {
        session.updatedAt = new Date().toISOString();
        sessions.set(sessionId, session);
      }
      
      res.json({
        success: true,
        data: {
          messages: [assistantMsg]
        }
      });

    } catch (e) {
      console.error('Error processing response:', {
        error: e.message,
        response: typeof responseText !== 'undefined' && responseText.length > 500 ? responseText.substring(0, 500) + '...' : responseText
      });
      throw new Error(`Error processing LLM response: ${e.message}`);
    }
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      success: false, 
      error: `Failed to get response from local LLM: ${error.message}` 
    });
  }
});

// Client error reporting
app.post('/api/client-errors', (req, res) => {
  console.error('[CLIENT ERROR]', req.body);
  res.json({ success: true });
});

app.listen(port, () => {
  console.log(`🚀 Local server running at http://localhost:${port}`);
  console.log(`📡 Using local LLM at: ${process.env.CF_AI_BASE_URL || 'http://127.0.0.1:1234/v1'}`);
  console.log(`💡 Make sure your local LLM server (LM Studio) is running!`);
});
