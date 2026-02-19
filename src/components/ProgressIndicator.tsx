import { useChatStore } from '@/hooks/useChatStore';
import { Progress } from '@/components/ui/progress';
import { BrainCircuit, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export function ProgressIndicator() {
  const messages = useChatStore((state) => state.messages);
  const messageCount = messages.length;
  
  // Progress starts after 3 messages and completes at 10
  const startCount = 3;
  const endCount = 10;
  
  // Calculate progress percentage with better smoothing
  const rawProgress = Math.max(0, Math.min(100, ((messageCount - startCount) / (endCount - startCount)) * 100));
  
  // Add some visual enhancements to make progress more engaging
  const progress = rawProgress;
  const isNearingReflection = rawProgress > 70;
  const isAtReflection = messageCount >= 9;
  
  // Dynamic messaging based on progress
  let progressMessage = "Nearing a reflection point...";
  if (isAtReflection) {
    progressMessage = "Reflection point reached! Insights coming...";
  } else if (isNearingReflection) {
    progressMessage = "Almost there... preparing insights";
  } else if (rawProgress > 30) {
    progressMessage = "Building understanding...";
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="flex items-center gap-3 px-1"
    >
      <div className="flex-shrink-0">
        {isAtReflection ? (
          <Sparkles className="w-5 h-5 text-yellow-400 flex-shrink-0 animate-pulse" />
        ) : (
          <BrainCircuit className="w-5 h-5 text-indigo flex-shrink-0" />
        )}
      </div>
      <div className="w-full">
        <p className="text-xs text-gray-400 mb-1.5 flex items-center justify-between">
          <span>{progressMessage}</span>
          <span className="text-indigo font-medium">{messageCount}/{endCount}</span>
        </p>
        <Progress 
          value={progress} 
          className="h-2" 
          indicatorClassName={isAtReflection ? "bg-gradient-to-r from-yellow-400 to-orange-500" : "bg-indigo"}
        />
      </div>
    </motion.div>
  );
}