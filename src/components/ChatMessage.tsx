import { motion } from 'framer-motion';
import { Bot, User, Lightbulb, Target, HeartHandshake, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TypewriterText } from './TypewriterText';
import type { Message } from '../../worker/types';

interface ChatMessageProps {
  message: Message;
  isStreaming?: boolean;
}

const ClarityItem = ({ icon, title, content }: { icon: React.ReactNode; title: string; content: string }) => (
  <div className="flex items-start gap-3">
    <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-white/10 text-indigo">
      {icon}
    </div>
    <div>
      <h4 className="font-semibold text-sm text-indigo mb-1">{title}</h4>
      <p className="text-white/80 text-sm">{content}</p>
    </div>
  </div>
);

export function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === 'user';
  
  // Check if this is a flagged message
  const hasRedFlag = message.content.includes('[RED FLAG]');
  const displayContent = hasRedFlag 
    ? message.content.split('[RED FLAG]')[0].trim() 
    : message.content;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn('flex items-start gap-4', isUser ? 'justify-end' : 'justify-start')}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-indigo flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}
      <div
        className={cn(
          'max-w-md lg:max-w-2xl p-4 rounded-2xl text-white/90',
          isUser
            ? 'bg-indigo/90 rounded-br-none'
            : 'bg-black/40 border border-white/10 backdrop-blur-lg rounded-bl-none'
        )}
      >
        {hasRedFlag && isUser && (
          <div className="flex items-center gap-2 mb-3 p-2 bg-red-500/20 border border-red-500/30 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span className="text-red-300 text-sm font-medium">Safety Concern Detected</span>
          </div>
        )}
        <p className="whitespace-pre-wrap">
          {!isUser && isStreaming ? (
            <TypewriterText text={displayContent} speed={15} />
          ) : (
            displayContent
          )}
        </p>
        {message.clarityOutput && (
          <div className="mt-4 pt-4 border-t border-white/10 space-y-4 bg-black/30 p-3 rounded-lg">
            <ClarityItem
              icon={<HeartHandshake size={16} />}
              title="Emotional Summary"
              content={message.clarityOutput.summary.replace('🪞', '').trim()}
            />
            <ClarityItem
              icon={<Lightbulb size={16} />}
              title="Core Insight"
              content={message.clarityOutput.insight.replace('💡', '').trim()}
            />
            <ClarityItem
              icon={<Target size={16} />}
              title="Grounded Suggestion"
              content={message.clarityOutput.suggestion.replace('🌱', '').trim()}
            />
          </div>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-teal flex items-center justify-center flex-shrink-0">
          <User className="w-5 h-5 text-charcoal" />
        </div>
      )}
    </motion.div>
  );
}