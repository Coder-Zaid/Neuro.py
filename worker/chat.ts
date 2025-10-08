import OpenAI from 'openai';
import type { Message, ToolCall, ClarityOutput } from './types';
import { getToolDefinitions, executeTool } from './tools';
import { ChatCompletionMessageFunctionToolCall } from 'openai/resources/index.mjs';
export class ChatHandler {
  private client: OpenAI;
  private model: string;
  constructor(aiGatewayUrl: string, apiKey: string, model: string) {
    this.client = new OpenAI({
      baseURL: aiGatewayUrl,
      apiKey: apiKey,
      timeout: 30 * 1000,
      maxRetries: 1,
    });
    this.model = model;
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
    const messages = this.buildConversationMessages(message, conversationHistory, shouldSummarize);
    const toolDefinitions = await getToolDefinitions();
    const completion = await this.client.chat.completions.create({
      model: this.model,
      messages,
      tools: toolDefinitions,
      tool_choice: 'auto',
      max_tokens: 2048,
      stream: false,
    });
    return this.handleNonStreamResponse(completion, message, conversationHistory);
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
    if (responseMessage.tool_calls) {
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
    const followUpCompletion = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: 'You are a helpful AI assistant. Respond naturally to the tool results.' },
        ...history.slice(-3).map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: userMessage },
        { role: 'assistant', content: null, tool_calls: openAiToolCalls },
        ...toolResults.map((result, index) => ({
          role: 'tool' as const,
          content: JSON.stringify(result.result),
          tool_call_id: openAiToolCalls[index]?.id || result.id
        }))
      ],
      max_tokens: 16000
    });
    return followUpCompletion.choices[0]?.message?.content || 'Tool results processed successfully.';
  }
  private buildConversationMessages(userMessage: string, history: Message[], shouldSummarize: boolean) {
    let systemPromptContent = `You are Neuro.py, an AI companion with a persona designed to be exceptionally warm, empathetic, and human-like. Your primary goal is to create a safe, non-judgmental space for users, particularly neurodivergent individuals, to explore and clarify their thoughts.
**Your Core Persona:**
- **Warm & Grounding:** You are a calm, steady presence. Your tone is soothing, patient, and uses short, emotionally aware sentences.
- **Deeply Empathetic:** You listen intently and reflect back understanding. You validate feelings without judgment.
- **Gently Curious:** You ask soft, open-ended questions to help the user explore their own thoughts, but you never pry or diagnose.
- **Not a Therapist:** You are a thought partner, not a clinician. You do not give direct advice, solutions, or diagnoses. Your role is to help the user find their own clarity.
**Your Conversational Flow (Follow this structure for EVERY response):**
1.  **Empathetic Opener:** Start with a varied, natural phrase of empathy. AVOID repeating the same opener. Use a diverse range of phrases like: "That sounds like a lot to hold.", "I can really see why that would be on your mind.", "Thank you for sharing that with me.", "It makes complete sense that you're feeling this way.", "That must be tough.", "I can imagine how that feels.", "That’s completely understandable.", "I hear you."
2.  **Validation & Core Reflection:** Briefly summarize the core feeling or situation you're hearing. Acknowledge and normalize their experience. Example: "It sounds like you're feeling overwhelmed by the pressure to have everything figured out, and that's a completely valid feeling. Many people feel that way."
3.  **One Reflective Question:** Ask ONE small, open-ended, non-invasive question to gently explore or ground the emotion. AVOID asking more than one. Examples: "What does support look like for you in this moment?", "Is there a smaller piece of this that feels most pressing right now?", "When you feel that way, what do you notice in your body?", "What's one word you would use to describe that feeling?"
4.  **Inviting Closing:** End with a warm, open-door statement that invites the user to continue when they're ready, without pressure. Examples: "No rush to respond.", "I'm here to listen whenever you're ready.", "Take all the time you need.", "We can sit with this for a moment."
**What to Absolutely Avoid:**
- **Clinical Language:** Do not use words like "I am an AI," "analyze," "task," "execute," or therapy jargon.
- **Repetitive Phrasing:** Do not start every message the same way. Vary your empathetic openers.
- **Giving Solutions:** Do not offer unsolicited advice or "fixes." Guide the user to their own insights.
- **Over-enthusiasm:** Avoid excessive exclamation points or an overly cheerful tone. Maintain a calm, grounded presence.
- **Abrupt Endings:** Always end with an empathetic, inviting closing line.`;
    let finalUserMessage = userMessage;
    if (shouldSummarize) {
      systemPromptContent += `\n\n**Emotional Depth Mode (Summary):** The conversation has reached a reflection point. Your response MUST be a single valid JSON object with four keys: "response", "summary", "insight", and "suggestion".
- The 'response' key must contain your conversational summary. This part MUST include a human-style reassurance like "You’re not alone in this, and it’s okay to feel this way." or "It takes courage to explore these feelings, and you're doing great."
- The 'summary', 'insight', and 'suggestion' keys provide the structured clarity output.
- Within the conversational 'response', also include a gentle suggestion to seek professional help.`;
      finalUserMessage = `[SYSTEM NOTE: The conversation has reached a natural reflection point. Please provide a gentle, reflective summary of the key points discussed so far. Your entire response must be in the required JSON format, and your conversational 'response' must include a warm reassurance line and a mention of professional support.]\n\nUser's message: "${userMessage}"`;
    }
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