import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Menu, 
  Archive, 
  Settings, 
  User as UserIcon, 
  Star, 
  Users, 
  MessageSquare, 
  Plus
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from './AuthProvider';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Chat } from '../types';
import { format } from 'date-fns';

interface SidebarProps {
  onSelectChat: (chat: Chat) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  selectedChatId?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ onSelectChat, onNewChat, onOpenSettings, selectedChatId }) => {
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'archived'>('all');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Chat[];
      setChats(chatList);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredChats = chats.filter(chat => 
    chat.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-[300px] md:w-[380px] h-full flex flex-col border-r border-gray-200 dark:border-zinc-800 bg-[var(--color-tg-bg)]">
      {/* Header */}
      <div className="p-4 flex items-center gap-3">
        <button 
          onClick={onOpenSettings}
          className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-100 dark:bg-zinc-800 border-none rounded-2xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-tg-blue transition-all"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 border-b border-gray-100 dark:border-zinc-800">
        {['All', 'Archived'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase() as any)}
            className={cn(
              "px-4 py-2 text-sm font-medium transition-all relative",
              activeTab === tab.toLowerCase() ? "text-tg-blue" : "text-gray-500"
            )}
          >
            {tab}
            {activeTab === tab.toLowerCase() && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-tg-blue" 
              />
            )}
          </button>
        ))}
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-1">
        {filteredChats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat)}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-2xl transition-all group",
              selectedChatId === chat.id 
                ? "bg-tg-blue text-white" 
                : "hover:bg-gray-100 dark:hover:bg-zinc-800"
            )}
          >
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-tg-blue-light/20 flex items-center justify-center overflow-hidden">
                {chat.photoURL ? (
                  <img src={chat.photoURL} alt={chat.title} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className={cn("w-6 h-6", selectedChatId === chat.id ? "text-white" : "text-tg-blue")} />
                )}
              </div>
              <div className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-zinc-900 rounded-full" />
            </div>
            
            <div className="flex-1 text-left min-w-0">
              <div className="flex justify-between items-baseline mb-0.5">
                <h3 className="font-semibold truncate text-[15px]">
                  {chat.title || 'Unknown User'}
                </h3>
                <span className={cn(
                  "text-[12px]",
                  selectedChatId === chat.id ? "text-white/80" : "text-gray-400"
                )}>
                  {format(new Date(chat.updatedAt), 'HH:mm')}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <p className={cn(
                  "text-sm truncate",
                  selectedChatId === chat.id ? "text-white/80" : "text-gray-500"
                )}>
                  {chat.lastMessage?.content || 'No messages yet'}
                </p>
                {/* Unread count badge placeholder */}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Floating Action Button */}
      <div className="absolute bottom-6 right-6">
        <button 
          onClick={onNewChat}
          className="w-14 h-14 bg-tg-blue hover:bg-tg-blue-light text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
