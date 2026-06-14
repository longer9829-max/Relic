import React, { useState } from 'react';
import { useAuth } from './components/AuthProvider';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { NewChatModal } from './components/NewChatModal';
import { SettingsPanel } from './components/SettingsPanel';
import { Chat } from './types';
import { Loader2, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { user, loading, login } = useAuth();
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white dark:bg-zinc-900">
        <Loader2 className="w-8 h-8 text-tg-blue animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-zinc-950 p-6">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-sm"
        >
          <div className="w-20 h-20 bg-tg-blue rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent" />
             <MessageCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold mb-3 tracking-tight">Telegram 2026</h1>
          <p className="text-gray-500 dark:text-zinc-400 mb-8 leading-relaxed">
            Experience the future of messaging. Connect with your world, faster and more securely than ever.
          </p>
          
          <button 
            onClick={login}
            className="w-full h-14 bg-tg-blue hover:bg-tg-blue-light text-white font-semibold rounded-2xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-tg-blue/20"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5 bg-white rounded-full p-0.5" alt="Google" />
            Continue with Google
          </button>
          
          <p className="mt-6 text-[12px] text-gray-400 uppercase tracking-widest font-medium">
            Next Generation Messenger
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <main className="h-screen w-screen flex overflow-hidden bg-[var(--color-tg-bg)] safe-area-padding">
      {/* Responsive Sidebar/Chat Layout */}
      <div className={cn(
        "flex h-full w-full",
        selectedChat ? "md:flex" : "block"
      )}>
        <div className={cn(
          "h-full transition-all duration-300",
          selectedChat ? "hidden md:block" : "block w-full"
        )}>
          <Sidebar 
            selectedChatId={selectedChat?.id} 
            onSelectChat={setSelectedChat}
            onNewChat={() => setIsNewChatModalOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        </div>

        <div className={cn(
          "h-full flex-1 transition-all duration-300",
          selectedChat ? "block" : "hidden md:flex items-center justify-center bg-gray-50 dark:bg-zinc-950/20"
        )}>
          <AnimatePresence mode="wait">
            {selectedChat ? (
              <ChatWindow 
                key={selectedChat.id} 
                chat={selectedChat} 
                onBack={() => setSelectedChat(null)} 
              />
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center p-8"
              >
                <div className="w-24 h-24 bg-gray-100 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200 dark:border-zinc-700">
                   <MessageCircle className="w-10 h-10 text-gray-300 dark:text-zinc-600" />
                </div>
                <h2 className="text-lg font-medium text-gray-400">Select a chat to start messaging</h2>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-50 md:right-[unset] md:w-[380px] h-full shadow-2xl border-r border-gray-200 dark:border-zinc-800"
          >
            <SettingsPanel onClose={() => setIsSettingsOpen(false)} />
          </motion.div>
        )}
        
        {isNewChatModalOpen && (
          <NewChatModal 
            onClose={() => setIsNewChatModalOpen(false)}
            onChatCreated={(chat) => {
              setSelectedChat(chat);
              setIsNewChatModalOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

// Add these helper functions for class merging if not already available
import { cn } from './lib/utils';
