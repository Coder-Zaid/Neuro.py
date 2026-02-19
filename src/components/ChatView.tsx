import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { chatService } from '@/lib/chat';
import { Send, BrainCircuit } from 'lucide-react';
import { useChatStore } from '@/hooks/useChatStore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from './ChatMessage';
import { ProgressIndicator } from './ProgressIndicator';
import { motion, AnimatePresence } from 'framer-motion';
import { PlaceholdersAndVanishInput } from '@/components/ui/placeholders-and-vanish-input';
import { TypewriterText } from './TypewriterText';
function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-4 justify-start"
    >
      <div className="w-8 h-8 rounded-full bg-indigo flex items-center justify-center flex-shrink-0">
        <BotIconWithPulse />
      </div>
      <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-bl-none p-4 rounded-2xl">
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-white/80 rounded-full animate-pulse [animation-delay:0s]" />
            <div className="w-2 h-2 bg-white/80 rounded-full animate-pulse [animation-delay:0.2s]" />
            <div className="w-2 h-2 bg-white/80 rounded-full animate-pulse [animation-delay:0.4s]" />
        </div>
      </div>
    </motion.div>
  );
}
const BotIconWithPulse = () => (
    <div className="relative">
        <BrainCircuit className="w-5 h-5 text-white" />
        <span className="absolute top-0 right-0 -mr-1 -mt-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-teal"></span>
        </span>
    </div>
);
const WelcomeMessage = () => (
  <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
    <BrainCircuit className="w-16 h-16 text-indigo mb-4" />
    <h2 className="text-2xl font-semibold text-white mb-2">Welcome to Neuro.py</h2>
    <p className="max-w-md">
      <TypewriterText 
        text="This is a safe space to untangle your thoughts. What's on your mind today?" 
        speed={30}
      />
    </p>
  </div>
);
interface Suggestion {
  text: string;
  onClick: () => Promise<void>;
}

export function ChatView() {
  // Use individual selectors to prevent unnecessary re-renders
  const messages = useChatStore(state => state.messages);
  const isLoading = useChatStore(state => state.isLoading);
  const streamingMessage = useChatStore(state => state.streamingMessage);
  const { sendMessage } = useChatStore(state => state.actions);
  
  const [input, setInput] = useState('');
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [showReflectionButton, setShowReflectionButton] = useState(false);
  const [showReflection, setShowReflection] = useState(false);
  const [reflectionPoints, setReflectionPoints] = useState<{id: string; content: string}[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  // Show suggested messages only when there are no messages
  const showSuggestedMessages = messages.length === 0;

  // Memoize the suggestion handlers to prevent recreation on every render
  const handleSuggestionClick = useCallback(async (suggestion: string) => {
    // Set the input to show the selected suggestion
    setInput(suggestion);
    
    // Use the actual suggestion text that was clicked
    await sendMessage(suggestion);
  }, [sendMessage]);

  // Memoize the suggested messages array to prevent recreation on every render
  const suggestedMessages = useMemo<Suggestion[]>(() => [
    { 
      text: "I'm feeling overwhelmed and don't know where to start...", 
      onClick: () => handleSuggestionClick("I'm feeling overwhelmed and don't know where to start...") 
    },
    { 
      text: "I can't seem to focus on anything today...", 
      onClick: () => handleSuggestionClick("I can't seem to focus on anything today...") 
    },
    { 
      text: "I need help organizing my thoughts...", 
      onClick: () => handleSuggestionClick("I need help organizing my thoughts...") 
    },
    { 
      text: "I'm anxious about something but can't explain it...", 
      onClick: () => handleSuggestionClick("I'm anxious about something but can't explain it...") 
    },
    { 
      text: "My mind is racing with too many ideas...", 
      onClick: () => handleSuggestionClick("My mind is racing with too many ideas...") 
    },
  ], [handleSuggestionClick]);
  
  
  // Generate reflection point content based on conversation
  const generateReflectionPoint = (messages: any[]) => {
    // Get the last few messages (excluding the most recent user message if it exists)
    const assistantMessages = messages.filter(msg => msg.role === 'assistant');
    const lastFewMessages = assistantMessages.slice(-3).map(m => m.content);
    
    // If we don't have enough messages, use what we have
    if (lastFewMessages.length === 0) {
      return {
        id: `reflection-${Date.now()}`,
        content: "Let's take a moment to reflect on our conversation so far. You've shared some important thoughts, and I'm here to help you process them."
      };
    }
    
    // Create a more meaningful reflection based on the conversation flow
    let reflectionContent = "Let's take a moment to reflect on what we've discussed:\n\n";
    
    if (lastFewMessages.length >= 1) {
      reflectionContent += `• You mentioned: "${lastFewMessages[lastFewMessages.length - 1].substring(0, 100)}${lastFewMessages[lastFewMessages.length - 1].length > 100 ? '...' : ''}"\n`;
    }
    
    if (lastFewMessages.length >= 2) {
      reflectionContent += `• Earlier, you shared: "${lastFewMessages[lastFewMessages.length - 2].substring(0, 100)}${lastFewMessages[lastFewMessages.length - 2].length > 100 ? '...' : ''}"\n`;
    }
    
    if (lastFewMessages.length >= 3) {
      reflectionContent += `• And before that: "${lastFewMessages[lastFewMessages.length - 3].substring(0, 100)}${lastFewMessages[lastFewMessages.length - 3].length > 100 ? '...' : ''}"\n`;
    }
    
    reflectionContent += "\nTaking time to reflect on these points can help you gain clarity and identify patterns in your thoughts. What resonates most with you from our conversation?";
    
    return {
      id: `reflection-${Date.now()}`,
      content: reflectionContent
    };
  };

  // State to track expanded reflection points
  const [expandedReflections, setExpandedReflections] = useState<Record<string, boolean>>({});

  // Function to toggle reflection point expansion
  const toggleReflectionExpansion = (id: string) => {
    setExpandedReflections(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Auto-scroll to bottom only when new messages arrive and user is near bottom
  useEffect(() => {
    const viewport = scrollAreaRef.current?.querySelector('div');
    if (!viewport) return;
    
    const isNearBottom = () => {
      // Consider "near bottom" if within 100px of the bottom
      return viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 100;
    };
    
    const scrollToBottom = () => {
      if (isNearBottom()) {
        viewport.scrollTo({
          top: viewport.scrollHeight,
          behavior: 'smooth'
        });
      }
    };

    // Initial scroll
    scrollToBottom();
    
    // Set up a MutationObserver to detect content changes
    const observer = new MutationObserver(() => {
      scrollToBottom();
    });
    
    // Start observing the viewport for changes
    observer.observe(viewport, {
      childList: true,
      subtree: true,
      characterData: true
    });
    
    // Clean up
    return () => {
      observer.disconnect();
    };
  }, [messages]); // Re-run when messages change

  // Track the latest assistant message for streaming effect
  useEffect(() => {
    if (messages.length > 0) {
      const latestMessage = messages[messages.length - 1];
      if (latestMessage.role === 'assistant') {
        setStreamingMessageId(latestMessage.id);
        // Clear streaming effect after 2 seconds of the message being complete
        const timer = setTimeout(() => {
          setStreamingMessageId(null);
          
          // Show reflection point after every 3 assistant messages
          const assistantMessages = messages.filter(msg => msg.role === 'assistant');
          if (assistantMessages.length > 0 && assistantMessages.length % 3 === 0) {
            // Generate reflection point when showing the button
            const newReflectionPoint = generateReflectionPoint(messages);
            setReflectionPoints([newReflectionPoint]);
            setShowReflectionButton(true);
            setShowReflection(false);
            
            // Auto-hide the button after 30 seconds if not clicked
            const hideTimer = setTimeout(() => {
              setShowReflectionButton(false);
            }, 30000);
            
            return () => clearTimeout(hideTimer);
          }
        }, latestMessage.content.length * 15 + 500);
        return () => clearTimeout(timer);
      }
    }
  }, [messages]);

  const handleSend = () => {
    if (input.trim()) {
      sendMessage(input);
      setInput('');
      
      // Hide any active reflection when sending a new message
      if (showReflectionButton) {
        setShowReflectionButton(false);
      }
      if (showReflection) {
        setShowReflection(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleSend();
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const showProgress = messages.length >= 4 && messages.length < 10;

  return (
    <main className="flex-1 flex flex-col h-full bg-charcoal/95">
      <ScrollArea ref={scrollAreaRef} className="flex-1 overflow-y-auto">
        <div className="space-y-6 p-6 bg-charcoal/95">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              isStreaming={msg.id === streamingMessageId && msg.role === 'assistant'}
            />
          ))}

          {/* Reflection Point Button */}
          {showReflectionButton && !showReflection && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => setShowReflection(true)}
                className="px-4 py-2 bg-indigo-700 text-white rounded-lg hover:bg-indigo-800 transition-colors"
              >
                View Reflection Point
              </button>
            </div>
          )}

          {/* Reflection Content */}
          {showReflection && reflectionPoints.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {reflectionPoints.map((reflection, index) => {
                const isExpanded = expandedReflections[reflection.id];
                const truncatedContent = reflection.content.length > 200 
                  ? reflection.content.substring(0, 200) + '...' 
                  : reflection.content;
                const displayContent = isExpanded ? reflection.content : truncatedContent;
                
                return (
                  <div 
                    key={reflection.id}
                    className="bg-black/40 border border-white/10 rounded-xl p-4 mt-4 backdrop-blur-sm cursor-pointer transition-all duration-300 hover:bg-black/50"
                    onClick={() => toggleReflectionExpansion(reflection.id)}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                      <h3 className="text-lg font-semibold text-indigo-400">Reflection Point {index + 1}</h3>
                      <div className="ml-auto">
                        <svg 
                          className={`w-5 h-5 text-gray-400 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    <p className="text-white/90 whitespace-pre-wrap">
                      {displayContent}
                    </p>
                    {reflection.content.length > 200 && (
                      <div className="mt-2 text-sm text-indigo-300">
                        {isExpanded ? 'Show less' : 'Show more'}
                      </div>
                    )}
                  </div>
                );
              })}
            </motion.div>
          )}

          {isLoading && <TypingIndicator />}

          {/* Welcome message and suggested messages */}
          {showSuggestedMessages && (
            <div className="text-center py-12">
              <WelcomeMessage />
              <div className="mt-8 space-y-2 max-w-md mx-auto">
                <p className="text-sm text-gray-400 mb-4">Or start with one of these:</p>
                {suggestedMessages.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={suggestion.onClick}
                    className="block w-full px-4 py-3 text-left bg-black/40 hover:bg-black/60 rounded-lg transition-colors text-sm text-gray-200 border border-white/5"
                  >
                    {suggestion.text}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-6 border-t border-white/10 bg-charcoal">
        <div className="max-w-4xl mx-auto space-y-4">
          <AnimatePresence>
            {showProgress && <ProgressIndicator />}
          </AnimatePresence>
          <div className="relative">
            <PlaceholdersAndVanishInput
              placeholders={showSuggestedMessages ? suggestedMessages.map(s => s.text) : []}
              onChange={handleChange}
              onSubmit={handleSubmit}
            />
          </div>
          <p className="text-xs text-center text-gray-500">
            Neuro.py is an AI assistant and not a replacement for a therapist. AI interactions are subject to usage limits.
          </p>
        </div>
      </div>
    </main>
  );
}
