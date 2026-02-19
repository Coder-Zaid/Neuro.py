import { Agent } from 'agents';
import type { Env } from './core-utils';
import type { ChatState, ClarityOutput } from './types';
import { ChatHandler } from './chat';
import { API_RESPONSES } from './config';
import { createMessage } from './utils';
import { containsFlaggedWords, HELPLINE_MESSAGE } from './safety';

// Enhanced mock AI response for local development
const generateMockAIResponse = (message: string, messageHistory: any[]): string => {
  // Check for safety concerns first
  if (containsFlaggedWords(message)) {
    return "I'm concerned about what you've shared. Your feelings are valid, and support is available. " + HELPLINE_MESSAGE;
  }

  // More sophisticated response generation based on conversation context
  const recentMessages = messageHistory.slice(-3);
  
  // Analyze the message content to provide contextually relevant responses
  const lowerMessage = message.toLowerCase();
  
  // Empathetic openers that vary based on context
  let empatheticOpeners = [
    "I hear you, and I appreciate you sharing that with me.",
    "Thank you for opening up. That takes courage.",
    "I can sense this is important to you.",
    "I'm really glad you're sharing this with me.",
    "I understand this might be difficult to talk about.",
    "It sounds like you're processing something significant.",
    "I'm here to listen without judgment.",
    "Your feelings make complete sense given what you've shared.",
    "That sounds like a lot to hold right now.",
    "I can really see why that would be on your mind.",
    "It makes complete sense that you're feeling this way.",
    "That must be tough to navigate.",
    "I can imagine how that feels.",
    "That's completely understandable.",
    "I'm hearing you, and I'm here for you."
  ];
  
  // Context-specific openers
  if (lowerMessage.includes('work') || lowerMessage.includes('job') || lowerMessage.includes('career')) {
    empatheticOpeners = [
      "Work challenges can be really overwhelming.",
      "It sounds like work is putting a lot of pressure on you right now.",
      "I can hear the frustration in how you're talking about your work situation.",
      "Workplace stress can affect us deeply.",
      "It takes strength to navigate challenging work environments."
    ];
  } else if (lowerMessage.includes('family') || lowerMessage.includes('parent') || lowerMessage.includes('relationship')) {
    empatheticOpeners = [
      "Family dynamics can be complex and challenging.",
      "It sounds like your family situation is weighing on you.",
      "Navigating family relationships can be really difficult.",
      "I can sense the complexity in your family situation.",
      "Family challenges can bring up a lot of difficult emotions."
    ];
  } else if (lowerMessage.includes('school') || lowerMessage.includes('study') || lowerMessage.includes('college')) {
    empatheticOpeners = [
      "Academic pressure can be really intense.",
      "It sounds like school is putting a lot of stress on you right now.",
      "I can hear how challenging your academic situation is.",
      "Educational stress can be overwhelming.",
      "It takes courage to face academic challenges."
    ];
  }
  
  // Validation phrases
  const validationPhrases = [
    "It's completely natural to feel this way when facing challenges.",
    "Many people would feel similarly in your situation.",
    "Your reaction shows your strength and self-awareness.",
    "It's okay to take time to understand your feelings.",
    "What you're experiencing is a normal human response.",
    "Your feelings are valid, and they matter.",
    "It's understandable that you'd feel this way.",
    "Your response shows your emotional intelligence.",
    "It takes strength to acknowledge these feelings.",
    "What you're feeling is a sign of your humanity.",
    "These emotions are part of being human.",
    "Your sensitivity is actually a strength."
  ];
  
  // Reflective questions that encourage deeper thinking
  const reflectiveQuestions = [
    "What does support look like for you in this moment?",
    "When you think about this situation, what feels most important right now?",
    "What's one small step that might feel manageable for you?",
    "How are you taking care of yourself through this?",
    "What would you like to explore further about this?",
    "What strengths have helped you navigate challenges before?",
    "How can I best support you as you process this?",
    "What do you notice in your body when you think about this?",
    "Is there a smaller piece of this that feels most pressing right now?",
    "What's one word you would use to describe that feeling?",
    "What would feel most helpful to you right now?",
    "What's one thing you're grateful for, even in this difficult time?",
    "When have you felt resilient before, and what helped?",
    "What would you tell a friend who was going through something similar?",
    "What do you need most from yourself right now?"
  ];
  
  // Context-specific questions
  if (lowerMessage.includes('work') || lowerMessage.includes('job') || lowerMessage.includes('career')) {
    reflectiveQuestions.push(
      "What boundaries might help protect your energy at work?",
      "When have you felt most confident in your professional abilities?",
      "What would a supportive work environment look like for you?"
    );
  } else if (lowerMessage.includes('family') || lowerMessage.includes('parent') || lowerMessage.includes('relationship')) {
    reflectiveQuestions.push(
      "What kind of support do you wish you had in your family?",
      "When have family relationships felt most positive?",
      "What boundaries might help in your family situation?"
    );
  } else if (lowerMessage.includes('school') || lowerMessage.includes('study') || lowerMessage.includes('college')) {
    reflectiveQuestions.push(
      "What study habits have worked well for you in the past?",
      "When have you felt most successful academically?",
      "What would help reduce your academic stress?"
    );
  }
  
  // Closing phrases that invite continued conversation
  const closingPhrases = [
    "Take all the time you need.",
    "We can sit with this for a moment.",
    "I'm here whenever you're ready to continue.",
    "No rush to respond - I'm here to listen.",
    "Your pace is perfect.",
    "I'm here to support you through this.",
    "I'm with you in this.",
    "You're not alone in this.",
    "I'm here for as long as you need.",
    "There's no pressure to figure it all out at once."
  ];
  
  // Context-aware responses for specific situations
  if (lowerMessage.includes('help') || lowerMessage.includes('stuck') || lowerMessage.includes('don\'t know') || lowerMessage.includes('confused')) {
    return `${getRandomItem(empatheticOpeners)} I can see you might be feeling stuck. Sometimes taking a small step back can help us see things more clearly. ${getRandomItem(reflectiveQuestions)} ${getRandomItem(closingPhrases)}`;
  }
  
  if (lowerMessage.includes('anxious') || lowerMessage.includes('worried') || lowerMessage.includes('nervous') || lowerMessage.includes('panic')) {
    return `${getRandomItem(empatheticOpeners)} Anxiety can feel overwhelming, but recognizing it is the first step. ${getRandomItem(validationPhrases)} ${getRandomItem(reflectiveQuestions)} ${getRandomItem(closingPhrases)}`;
  }
  
  if (lowerMessage.includes('overwhelm') || lowerMessage.includes('stress') || lowerMessage.includes('pressure')) {
    return `${getRandomItem(empatheticOpeners)} It sounds like you're carrying a lot right now. ${getRandomItem(validationPhrases)} ${getRandomItem(reflectiveQuestions)} ${getRandomItem(closingPhrases)}`;
  }
  
  if (lowerMessage.includes('sad') || lowerMessage.includes('depress') || lowerMessage.includes('down')) {
    return `${getRandomItem(empatheticOpeners)} It sounds like you're going through a difficult time. ${getRandomItem(validationPhrases)} ${getRandomItem(reflectiveQuestions)} ${getRandomItem(closingPhrases)}`;
  }
  
  if (lowerMessage.includes('angry') || lowerMessage.includes('mad') || lowerMessage.includes('frustrat')) {
    return `${getRandomItem(empatheticOpeners)} I can hear the frustration in what you're sharing. ${getRandomItem(validationPhrases)} ${getRandomItem(reflectiveQuestions)} ${getRandomItem(closingPhrases)}`;
  }
  
  if (lowerMessage.includes('lonely') || lowerMessage.includes('alone')) {
    return `${getRandomItem(empatheticOpeners)} Feeling lonely can be really difficult. ${getRandomItem(validationPhrases)} ${getRandomItem(reflectiveQuestions)} ${getRandomItem(closingPhrases)}`;
  }
  
  if (lowerMessage.includes('thank')) {
    return "You're very welcome. I'm glad I can be here to support you. Is there anything specific you'd like to explore further?";
  }
  
  // Default response with varied structure
  return `${getRandomItem(empatheticOpeners)} ${getRandomItem(validationPhrases)} ${getRandomItem(reflectiveQuestions)} ${getRandomItem(closingPhrases)}`;
};

// Helper function to get random item from array
const getRandomItem = (arr: string[]): string => {
  return arr[Math.floor(Math.random() * arr.length)];
};

// Enhanced clarity output for reflection points with better grounding solutions
const generateMockClarityOutput = (): ClarityOutput => {
  const summaries = [
    "We've been exploring your thoughts and feelings together, and I can see your self-awareness growing through our conversation.",
    "You've shared several important points that reveal your strength and resilience in facing life's challenges.",
    "Our conversation has touched on significant themes that are clearly important to your well-being and growth.",
    "I've noticed your thoughtful approach to understanding your experiences and emotions with genuine insight.",
    "You've been reflecting on meaningful aspects of your situation with a depth that shows your inner strength."
  ];
  
  const insights = [
    "Your perspective reveals a deep capacity for self-reflection and emotional intelligence that will serve you well.",
    "You're demonstrating the kind of thoughtful processing that leads to genuine personal growth and understanding.",
    "Your ability to articulate complex feelings shows your strength and the self-awareness that comes with it.",
    "The way you're approaching this situation reflects your resilience and your commitment to understanding yourself.",
    "Your reflections suggest a mature understanding of your emotional landscape and a willingness to engage with it."
  ];
  
  // More specific and actionable grounding suggestions
  const suggestions = [
    "Based on what we've discussed, I'd suggest trying the 5-4-3-2-1 grounding technique when you feel overwhelmed: notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste. This can help bring you back to the present moment. Also, consider journaling for 10 minutes each day about what you're grateful for - it can shift your focus toward positive aspects of your life.",
    "I'd recommend creating a simple daily routine that includes one small act of self-care, like a short walk, listening to music you enjoy, or practicing mindful breathing for 5 minutes. When facing difficult emotions, try writing yourself a kind letter, as if you were comforting a close friend going through the same experience. This practice of self-compassion can be incredibly healing.",
    "Consider breaking down your concerns into smaller, manageable steps. Focus on just one small action you can take today rather than trying to solve everything at once. Also, try the 'STOP' technique when you feel anxious: Stop what you're doing, Take a breath, Observe your thoughts and feelings without judgment, and Proceed with what you were doing or choose a more helpful response.",
    "Try setting boundaries with situations or people that drain your energy, and make time for activities that replenish you. When you're feeling low, reach out to one person you trust - even a brief connection can provide comfort. Creating a 'coping toolkit' with strategies that have helped you before can be valuable to have ready when you need them.",
    "Practice self-compassion by speaking to yourself as kindly as you would to a good friend. When negative thoughts arise, try the 'thought defusion' technique: Acknowledge the thought ('I'm having the thought that...'), remind yourself that thoughts are not facts, and gently redirect your attention to the present moment. Also, consider joining a support group where you can connect with others who understand what you're going through."
  ];
  
  return {
    summary: getRandomItem(summaries),
    insight: getRandomItem(insights),
    suggestion: getRandomItem(suggestions)
  };
};

export class ChatAgent extends Agent<Env, ChatState> {
  private chatHandler?: ChatHandler;
  initialState: ChatState = {
    messages: [],
    sessionId: crypto.randomUUID(),
    isProcessing: false,
    model: 'mistral-7b-instruct-v0.1', // Local LM Studio model
    summaryOffered: false
  };

  async onStart(): Promise<void> {
    // Always ensure the model is set correctly
    console.log('=== Agent onStart called ===');
    console.log('Initial state model:', this.initialState.model);
    console.log('Current state model:', this.state.model);
    console.log('CF_AI_BASE_URL:', this.env.CF_AI_BASE_URL);
    console.log('CF_AI_API_KEY exists:', !!this.env.CF_AI_API_KEY);
    
    // Check if we're in development mode
    const isDevMode = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';
    console.log('isDevMode (onStart):', isDevMode);
    
    // Force the model to be set to our desired model
    if (this.state.model !== this.initialState.model) {
      console.log('Forcing model update from', this.state.model, 'to', this.initialState.model);
      this.setState({ ...this.state, model: this.initialState.model });
    }
    
    if (this.env.CF_AI_API_KEY) {
      console.log('CF_AI_API_KEY length:', this.env.CF_AI_API_KEY.length);
      console.log('CF_AI_API_KEY contains placeholder:', this.env.CF_AI_API_KEY.includes('your-openrouter-api-key-here'));
    }
    
    const hasValidAICredentials = this.env.CF_AI_BASE_URL && 
                                  (this.env.CF_AI_BASE_URL.includes('localhost') || this.env.CF_AI_BASE_URL.includes('127.0.0.1'));
    
    console.log('hasValidAICredentials (onStart):', hasValidAICredentials);
    
    if (hasValidAICredentials) {
      console.log('Creating ChatHandler...');
      this.chatHandler = new ChatHandler(
        this.env.CF_AI_BASE_URL,
        this.env.CF_AI_API_KEY,
        this.state.model
      );
      console.log('ChatHandler created successfully');
    } else {
      console.log('ChatHandler not created due to missing or invalid credentials');
    }
    console.log('=== Agent onStart completed ===');
  }

  async onRequest(request: Request): Promise<Response> {
    console.log('=== onRequest called ===');
    console.log('Request URL:', request.url);
    console.log('Request method:', request.method);
    
    // Check if we're in development mode and missing AI credentials
    const isDevMode = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';
    const hasValidAICredentials = this.env.CF_AI_BASE_URL && 
                                  (this.env.CF_AI_BASE_URL.includes('localhost') || this.env.CF_AI_BASE_URL.includes('127.0.0.1'));
    
    console.log('isDevMode:', isDevMode);
    console.log('hasValidAICredentials:', hasValidAICredentials);
    console.log('CF_AI_BASE_URL:', this.env.CF_AI_BASE_URL);
    console.log('CF_AI_API_KEY exists:', !!this.env.CF_AI_API_KEY);
    if (this.env.CF_AI_API_KEY) {
      console.log('CF_AI_API_KEY length:', this.env.CF_AI_API_KEY.length);
      console.log('CF_AI_API_KEY contains placeholder:', this.env.CF_AI_API_KEY.includes('your-openrouter-api-key-here'));
    }

    try {
      const url = new URL(request.url);
      const method = request.method;
      
      console.log('Parsed URL pathname:', url.pathname);
      
      if (method === 'GET' && url.pathname === '/messages') {
        console.log('Handling GET /messages');
        return this.handleGetMessages();
      }
      
      if (method === 'POST' && url.pathname === '/chat') {
        console.log('Handling POST /chat');
        console.log('isDevMode:', isDevMode);
        console.log('hasValidAICredentials:', hasValidAICredentials);
        
        // For development without valid credentials, use mock responses
        if (isDevMode && !hasValidAICredentials) {
          console.log('Using mock responses - DEV MODE WITHOUT CREDENTIALS');
          const body = await request.json() as { message: string; model?: string };
          return this.handleMockChatMessage(body);
        }
        
        // For production or development with valid credentials, use real AI
        if (!hasValidAICredentials) {
          console.log('No valid AI credentials - returning error');
          return Response.json({
            success: false,
            error: 'Local LM Studio not configured. Please check LM Studio is running at 127.0.0.1:1234 with a model loaded.'
          }, { status: 500 });
        }
        
        console.log('Parsing request body');
        const body = await request.json() as { message: string; model?: string };
        console.log('Request body:', JSON.stringify(body));
        return this.handleChatMessage(body);
      }
      
      if (method === 'DELETE' && url.pathname === '/clear') {
        console.log('Handling DELETE /clear');
        return this.handleClearMessages();
      }
      
      if (method === 'POST' && url.pathname === '/model') {
        console.log('Handling POST /model');
        const body = await request.json() as { model: string };
        return this.handleModelUpdate(body);
      }
      
      console.log('No matching route found');
      return Response.json({ success: false, error: API_RESPONSES.NOT_FOUND }, { status: 404 });
    } catch (error) {
      console.error('Request handling error:', error);
      // Use the processing error for general errors
      return Response.json({ success: false, error: API_RESPONSES.PROCESSING_ERROR }, { status: 500 });
    }
  }

  private handleGetMessages(): Response {
    return Response.json({ success: true, data: this.state });
  }

  private async handleChatMessage(body: { message: string; model?: string }): Promise<Response> {
    console.log('=== handleChatMessage called ===');
    console.log('Raw body:', JSON.stringify(body));
    
    const { message, model } = body;
    console.log('Current model:', this.state.model);
    console.log('Requested model:', model);
    console.log('ChatHandler exists:', !!this.chatHandler);
    
    // Ensure chat handler is initialized with correct model
    if (!this.chatHandler) {
      console.log('ChatHandler not initialized, creating now...');
      if (this.env.CF_AI_BASE_URL && (this.env.CF_AI_BASE_URL.includes('localhost') || this.env.CF_AI_BASE_URL.includes('127.0.0.1'))) {
        this.chatHandler = new ChatHandler(
          this.env.CF_AI_BASE_URL,
          this.env.CF_AI_API_KEY || 'not-needed',
          this.state.model
        );
        console.log('ChatHandler created successfully in handleChatMessage');
      } else {
        console.log('Cannot create ChatHandler due to missing or invalid credentials');
        return Response.json({
          success: false,
          error: 'Local LM Studio not configured. Please check LM Studio is running with a model loaded.'
        }, { status: 500 });
      }
    }
    
    if (!message?.trim()) {
      console.log('No message provided');
      return Response.json({ success: false, error: API_RESPONSES.MISSING_MESSAGE }, { status: 400 });
    }
    
    // Update model if needed
    if (model && model !== this.state.model) {
      console.log('Updating model in handleChatMessage');
      this.setState({ ...this.state, model });
      this.chatHandler?.updateModel(model);
    }
    
    const shouldSummarize = this.state.messages.length === 9 && !this.state.summaryOffered;
    const conversationHistory = this.state.messages;
    
    // Check for safety concerns and add user message with flag if needed
    let finalMessage = message.trim();
    if (containsFlaggedWords(message)) {
      finalMessage += "\n\n[RED FLAG] " + HELPLINE_MESSAGE;
    }
    
    const userMessage = createMessage('user', finalMessage);
    
    this.setState({
      ...this.state,
      messages: [...this.state.messages, userMessage],
      isProcessing: true
    });
    
    try {
      console.log('Calling chatHandler.processMessage');
      if (!this.chatHandler) {
        console.log('Chat handler not initialized - throwing error');
        throw new Error('Chat handler not initialized');
      }
      const response = await this.chatHandler.processMessage(
        message,
        conversationHistory,
        shouldSummarize
      );
      console.log('ChatHandler response received:', JSON.stringify(response));
      const assistantMessage = createMessage('assistant', response.content, response.toolCalls);
      if (response.clarityOutput) {
        assistantMessage.clarityOutput = response.clarityOutput;
      }
      this.setState({
        ...this.state,
        messages: [...this.state.messages, assistantMessage],
        isProcessing: false,
        summaryOffered: this.state.summaryOffered || shouldSummarize
      });
      console.log('=== handleChatMessage completed successfully ===');
      return Response.json({ success: true, data: this.state });
    } catch (error) {
      console.error('Chat processing error:', error);
      this.setState({ ...this.state, isProcessing: false });
      let errorMessage: string = API_RESPONSES.PROCESSING_ERROR;
      
      // Check for specific error types
      if (error instanceof Error) {
        if (error.message.toLowerCase().includes('timeout')) {
          errorMessage = API_RESPONSES.AI_TIMEOUT_ERROR;
        } else if (error.message.toLowerCase().includes('endpoints found')) {
          errorMessage = API_RESPONSES.AI_CONFIG_ERROR;
        } else {
          // For other errors, we'll still use the generic processing error
          // but log the specific error for debugging
          console.error('Specific error details:', error.message);
        }
      }
      
      console.log('=== handleChatMessage failed ===');
      return Response.json({ success: false, error: errorMessage }, { status: 500 });
    }
  }

  private async handleMockChatMessage(body: { message: string; model?: string }): Promise<Response> {
    const { message, model } = body;
    if (!message?.trim()) {
      return Response.json({ success: false, error: API_RESPONSES.MISSING_MESSAGE }, { status: 400 });
    }
    
    if (model && model !== this.state.model) {
      this.setState({ ...this.state, model });
    }
    
    const shouldSummarize = this.state.messages.length === 9 && !this.state.summaryOffered;
    const conversationHistory = this.state.messages;
    
    // Check for safety concerns
    let finalMessage = message.trim();
    let hasSafetyConcern = false;
    if (containsFlaggedWords(message)) {
      hasSafetyConcern = true;
      finalMessage += "\n\n[RED FLAG] " + HELPLINE_MESSAGE;
    }
    
    // Create user message and add it to state (this was missing)
    const userMessage = createMessage('user', finalMessage);
    
    this.setState({
      ...this.state,
      messages: [...this.state.messages, userMessage],
      isProcessing: true
    });
    
    // Simulate AI processing delay (shorter for mock)
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
    
    try {
      // Generate contextually relevant response based on the actual user message
      const mockResponse = generateMockAIResponse(message, conversationHistory);
      
      // Add clarity output for summary point
      let clarityOutput;
      if (shouldSummarize) {
        clarityOutput = generateMockClarityOutput();
      }
      
      const assistantMessage = createMessage('assistant', mockResponse);
      if (clarityOutput) {
        assistantMessage.clarityOutput = clarityOutput;
      }
      
      this.setState({
        ...this.state,
        messages: [...this.state.messages, assistantMessage],
        isProcessing: false,
        summaryOffered: this.state.summaryOffered || shouldSummarize
      });
      
      return Response.json({ success: true, data: this.state });
    } catch (error) {
      console.error('Mock chat processing error:', error);
      this.setState({ ...this.state, isProcessing: false });
      return Response.json({ success: false, error: API_RESPONSES.PROCESSING_ERROR }, { status: 500 });
    }
  }

  private handleClearMessages(): Response {
    this.setState({ ...this.state, messages: [], summaryOffered: false });
    return Response.json({ success: true, data: this.state });
  }

  private handleModelUpdate(body: { model: string }): Response {
    const { model } = body;
    console.log('Updating model from', this.state.model, 'to', model);
    this.setState({ ...this.state, model });
    this.chatHandler?.updateModel(model);
    console.log('Model updated to', this.state.model);
    return Response.json({ success: true, data: this.state });
  }
}