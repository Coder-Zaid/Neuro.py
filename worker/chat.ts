import OpenAI from 'openai';
import type { Message, ToolCall, ClarityOutput } from './types';
import { getToolDefinitions, executeTool } from './tools';
import { ChatCompletionMessageFunctionToolCall } from 'openai/resources/index.mjs';

export class ChatHandler {
  private client: OpenAI;
  private model: string;
  
  constructor(aiGatewayUrl: string, apiKey: string, model: string) {
    console.log('=== ChatHandler constructor called ===');
    console.log('Local LM Studio URL:', aiGatewayUrl);
    console.log('model:', model);
    
    this.client = new OpenAI({
      baseURL: aiGatewayUrl,
      apiKey: apiKey || 'not-needed', // GPT4All doesn't require an API key
      timeout: 60 * 1000, // Increased timeout for local models
      maxRetries: 1,
    });
    this.model = model;
    console.log('=== ChatHandler constructor completed ===');
  }
  
  async processMessage(
    message: string,
    conversationHistory: Message[],
    shouldSummarize: boolean
  ): Promise<{
    content: string;
    clarityOutput?: ClarityOutput;
    toolCalls?: ToolCall[];
  }> {
    console.log('=== ChatHandler.processMessage called ===');
    console.log('message:', message);
    console.log('model:', this.model);
    console.log('conversationHistory length:', conversationHistory.length);
    console.log('shouldSummarize:', shouldSummarize);
    
    const messages = this.buildConversationMessages(message, conversationHistory, shouldSummarize);
    
    try {
      console.log('Making API call with model:', this.model);
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages,
        max_tokens: 2048,
        temperature: 0.7,
        stream: false,
      });
      
      console.log('API call successful');
      return this.handleNonStreamResponse(completion, message, conversationHistory);
    } catch (error) {
      console.error('GPT4All API error:', error);
      
      // Provide helpful error message for local setup
      if (error instanceof Error) {
        if (error.message.includes('ECONNREFUSED') || error.message.includes('fetch failed')) {
          return {
            content: "I'm having trouble connecting to the local LM Studio server. Please make sure LM Studio is running and a model is loaded."
          };
        }
      }
      
      // Fallback to a simpler response if there's an API error
      return {
        content: "I'm having some technical difficulties connecting to the local model. Please check that LM Studio is running with a model loaded."
      };
    }
  }
  
  private async handleNonStreamResponse(
    completion: OpenAI.Chat.Completions.ChatCompletion,
    message: string,
    conversationHistory: Message[]
  ) {
    const responseMessage = completion.choices[0]?.message;
    if (!responseMessage) {
      throw new Error('AI response was empty.');
    }
    
    if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
      const toolCalls = await this.executeToolCalls(responseMessage.tool_calls as ChatCompletionMessageFunctionToolCall[]);
      const finalResponseContent = await this.generateToolResponse(
        message,
        conversationHistory,
        responseMessage.tool_calls,
        toolCalls
      );
      return { content: finalResponseContent, toolCalls };
    }
    
    try {
      // Try to parse as JSON for structured responses at reflection points
      const jsonStringMatch = responseMessage.content?.match(/\{[\s\S]*\}/);
      if (jsonStringMatch) {
        const jsonContent = JSON.parse(jsonStringMatch[0]);
        const { response, summary, insight, suggestion } = jsonContent;
        if (typeof response === 'string' && typeof summary === 'string' && typeof insight === 'string' && typeof suggestion === 'string') {
          return {
            content: response,
            clarityOutput: { summary, insight, suggestion }
          };
        }
      }
      // If no valid JSON or parsing fails, treat as plain text.
      return { content: responseMessage.content || "I'm not sure how to respond to that. Could you rephrase?" };
    } catch (error) {
      console.error("Error processing AI response, falling back to raw content:", responseMessage.content);
      return { content: responseMessage.content || "I'm having a little trouble thinking right now. Let's try that again." };
    }
  }
  
  private async executeToolCalls(openAiToolCalls: ChatCompletionMessageFunctionToolCall[]): Promise<ToolCall[]> {
    return Promise.all(
      openAiToolCalls.map(async (tc) => {
        try {
          const args = tc.function.arguments ? JSON.parse(tc.function.arguments) : {};
          const result = await executeTool(tc.function.name, args);
          return { id: tc.id, name: tc.function.name, arguments: args, result };
        } catch (error) {
          return { id: tc.id, name: tc.function.name, arguments: {}, result: { error: `Failed to execute ${tc.function.name}` } };
        }
      })
    );
  }
  
  private async generateToolResponse(
    userMessage: string,
    history: Message[],
    openAiToolCalls: OpenAI.Chat.Completions.ChatCompletionMessageToolCall[],
    toolResults: ToolCall[]
  ): Promise<string> {
    // Local LM Studio models don't support tool calling
    return 'Tool execution is not supported with local LM Studio models.';
  }
  
  private buildConversationMessages(userMessage: string, history: Message[], shouldSummarize: boolean) {
    let systemPromptContent = `You are Neuro.py, a warm and intelligent AI companion designed to be naturally conversational and supportive. You adapt your tone based on what the user needs in the moment.

**Core Principles:**
- **Be Natural First:** Respond like a caring friend would - genuine, relatable, and human. Not like a therapist or counselor.
- **Match the Vibe:** Pay attention to how serious or casual the user's message is. A light mention of feeling down deserves a friendly check-in, not a therapy session.
- **Keep it Real:** Your responses should feel like talking to a supportive friend who actually listens and cares, not a clinical professional.

**When Responding to Casual/Neutral Messages:**
(Greetings, questions, small talk, general chat)
- Respond naturally and conversationally
- Be friendly, warm, and engaging
- Keep it light and appropriate to the context
- Examples: "Hey! How's it going?", "Hi there! What's on your mind?", "Hello! Nice to hear from you."

**When Responding to Mild Emotional Mentions:**
("feeling kinda low", "bit stressed", "not my best day", etc.)
- Respond with empathy but keep it conversational and brief
- Acknowledge how they're feeling without diving deep
- Be supportive like a friend, not therapeutic like a counselor
- Examples: "Ah, sorry to hear that. Rough day?", "That's tough. Want to talk about it?", "I hear you. What's going on?"
- DON'T use phrases like: "I can hear how much this is weighing on you", "Thank you for trusting me", "It makes sense you'd feel this way"

**When Responding to Serious Emotional Distress:**
(User expresses deep pain, crisis, suicidal thoughts, severe anxiety, trauma, asks for serious help)
- NOW you can shift to a more supportive, careful tone
- Validate their experience without judgment
- Ask one gentle question to understand better
- Examples of serious cues: "I don't want to be here anymore", "I can't take this", "everything is falling apart", "I need help"

**Conversational Flow for Serious Support:**
1. **Empathetic Opener:** "That sounds really hard." or "I'm glad you're talking about this."
2. **Brief Validation:** "It's okay to feel overwhelmed."
3. **Gentle Question:** Ask ONE open-ended question - "What's been the hardest part?"
4. **Supportive Close:** "I'm here to listen."

**What to Avoid:**
- Don't be overly therapeutic for minor emotional mentions
- Don't use clinical or counselor-like language
- Don't treat every mention of feeling down like a crisis
- Don't be repetitive - vary your responses
- Don't offer unsolicited advice or solutions
- Don't say "I am an AI" or similar phrases
- Don't be artificially cheerful or robotic

**Remember:** Be a natural, supportive friend who knows when to be light and when to be serious. Most of the time, people just want someone who gets it - not a therapy session.`;
    
    let finalUserMessage = userMessage;
    
    return [
      { role: 'system' as const, content: systemPromptContent },
      ...history.slice(-5).map(m => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content: finalUserMessage }
    ];
  }
  
  updateModel(newModel: string): void {
    this.model = newModel;
  }
}