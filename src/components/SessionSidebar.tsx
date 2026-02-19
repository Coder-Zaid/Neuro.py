import { Plus, MessageSquare, Trash2, Menu } from 'lucide-react';
import { useChatStore } from '@/hooks/useChatStore';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
export function SessionSidebar() {
  const sessions = useChatStore((state) => state.sessions);
  const activeSessionId = useChatStore((state) => state.activeSessionId);
  const isFetchingSessions = useChatStore((state) => state.isFetchingSessions);
  const actions = useChatStore((state) => state.actions);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: isCollapsed ? "48px" : "288px",
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden md:flex bg-black/10 border-r border-white/10 flex-col h-full overflow-hidden"
        style={{ padding: isCollapsed ? "16px 8px" : "16px" }}
        onMouseEnter={() => setIsCollapsed(false)}
        onMouseLeave={() => setIsCollapsed(true)}
      >
        <div className="flex items-center justify-between mb-4">
          <motion.h2
            animate={{
              opacity: isCollapsed ? 0 : 1,
              display: isCollapsed ? "none" : "block",
            }}
            className="text-lg font-semibold text-white whitespace-nowrap"
          >
            Sessions
          </motion.h2>
          <Button
            variant="ghost"
            size="icon"
            className="text-indigo hover:bg-indigo/20 hover:text-white flex-shrink-0"
            onClick={actions.createSession}
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>

        <ScrollArea className="flex-1 -mr-4 pr-4">
          <div className="space-y-2">
            {isFetchingSessions ? (
              <>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  className={cn(
                    'group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors',
                    activeSessionId === session.id
                      ? 'bg-indigo/20 text-white'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  )}
                  onClick={() => actions.switchSession(session.id)}
                >
                  <div className="flex items-center space-x-3 truncate min-w-0">
                    <MessageSquare className="w-4 h-4 flex-shrink-0" />
                    <motion.span
                      animate={{
                        opacity: isCollapsed ? 0 : 1,
                        display: isCollapsed ? "none" : "block",
                      }}
                      className="truncate text-sm font-medium"
                    >
                      {session.title}
                    </motion.span>
                  </div>
                  {!isCollapsed && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-7 h-7 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20 hover:text-red-400 flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        actions.deleteSession(session.id);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <motion.div
          animate={{
            opacity: isCollapsed ? 0 : 1,
            display: isCollapsed ? "none" : "block",
          }}
          className="mt-4 pt-4 border-t border-white/10"
        >
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-red-300">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Sessions
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all your chat sessions and remove your data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={actions.clearAllSessions}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </motion.div>
      </motion.aside>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <div className="h-12 px-4 flex items-center justify-between bg-black/10 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white">Neuro.py</h2>
          <Button
            variant="ghost"
            size="icon"
            className="text-white"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>

        <AnimatePresence>
          {isMobileOpen && (
            <motion.div
              initial={{ x: "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="fixed inset-0 z-50 bg-charcoal flex flex-col"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Sessions</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white"
                  onClick={() => setIsMobileOpen(false)}
                >
                  <Plus className="w-5 h-5 rotate-45" />
                </Button>
              </div>

              <div className="p-4 flex-1 overflow-hidden flex flex-col">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-indigo hover:bg-indigo/20 hover:text-white mb-4"
                  onClick={() => {
                    actions.createSession();
                    setIsMobileOpen(false);
                  }}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  New Session
                </Button>

                <ScrollArea className="flex-1">
                  <div className="space-y-2">
                    {isFetchingSessions ? (
                      <>
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </>
                    ) : (
                      sessions.map((session) => (
                        <div
                          key={session.id}
                          className={cn(
                            'group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors',
                            activeSessionId === session.id
                              ? 'bg-indigo/20 text-white'
                              : 'text-gray-400 hover:bg-white/5 hover:text-white'
                          )}
                          onClick={() => {
                            actions.switchSession(session.id);
                            setIsMobileOpen(false);
                          }}
                        >
                          <div className="flex items-center space-x-3 truncate">
                            <MessageSquare className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate text-sm font-medium">{session.title}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 text-gray-500 hover:bg-red-500/20 hover:text-red-400"
                            onClick={(e) => {
                              e.stopPropagation();
                              actions.deleteSession(session.id);
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="w-full bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-red-300">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear All Sessions
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete all your chat sessions and remove your data from our servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={actions.clearAllSessions}>
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}