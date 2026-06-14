import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Paperclip, 
  MoreVertical, 
  Smile, 
  Mic, 
  Phone, 
  Video, 
  Search,
  Check,
  CheckCheck,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from './AuthProvider';
import { db } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  doc,
  updateDoc
} from 'firebase/firestore';
import { DriveIntegration } from './DriveIntegration';
import { Chat, Message } from '../types';
import { io } from 'socket.io-client';

const socket = io();

interface ChatWindowProps {
  chat: Chat;
  onBack: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onBack }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [showDrive, setShowDrive] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chat.id) return;

    socket.emit('join-chat', chat.id);

    const q = query(
      collection(db, 'chats', chat.id, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
      scrollToBottom();
    });

    return () => unsubscribe();
  }, [chat.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || !user) return;

    const messageData = {
      chatId: chat.id,
      senderId: user.uid,
      content: inputText,
      type: 'text',
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    try {
      await addDoc(collection(db, 'chats', chat.id, 'messages'), {
        ...messageData,
        createdAt: serverTimestamp(),
      });

      // Update last message in chat
      await updateDoc(doc(db, 'chats', chat.id), {
        lastMessage: messageData,
        updatedAt: new Date().toISOString(),
      });

      socket.emit('send-message', messageData);
      setInputText('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleSendDriveFile = async (file: any) => {
    if (!user) return;
    const messageData = {
      chatId: chat.id,
      senderId: user.uid,
      content: `Shared file: ${file.name}`,
      type: 'file',
      fileUrl: file.webViewLink,
      fileName: file.name,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    await addDoc(collection(db, 'chats', chat.id, 'messages'), {
      ...messageData,
      createdAt: serverTimestamp(),
    });
    setShowDrive(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[var(--color-tg-bg-secondary)] relative overflow-hidden">
      {/* Background Decor (Blur circles) */}
      <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-tg-blue/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-tg-blue-light/5 rounded-full blur-[100px]" />

      {/* Header */}
      <header className="h-16 flex items-center justify-between px-4 glass-morphism z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="md:hidden p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="w-10 h-10 rounded-full bg-tg-blue-light/20 flex items-center justify-center">
            {chat.photoURL ? (
              <img src={chat.photoURL} alt={chat.title} className="w-full h-full object-cover rounded-full" />
            ) : (
              <span className="text-tg-blue font-bold">
                {chat.title?.[0]?.toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h2 className="font-semibold text-[15px]">{chat.title}</h2>
            <p className="text-[12px] text-tg-blue">online</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors text-tg-text-secondary">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors text-tg-text-secondary">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors text-tg-text-secondary">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-0 hide-scrollbar">
        {messages.map((msg, idx) => {
          const isMe = msg.senderId === user?.uid;
          const showAvatar = idx === 0 || messages[idx - 1].senderId !== msg.senderId;

          return (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              key={msg.id}
              className={cn(
                "flex items-end gap-2 max-w-[85%] md:max-w-[70%] mb-1",
                isMe ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              {!isMe && (
                <div className="w-8 h-8 rounded-full bg-tg-blue-light/10 flex-shrink-0 flex items-center justify-center overflow-hidden">
                  {showAvatar ? (
                    <img src={chat.photoURL} className="w-full h-full object-cover" />
                  ) : <div className="w-8" />}
                </div>
              )}
              <div className={cn(
                "group relative pr-12 pb-2",
                isMe ? "message-bubble-sent" : "message-bubble-received"
              )}>
                {msg.type === 'file' ? (
                  <a 
                    href={msg.fileUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-3 p-2 bg-black/10 rounded-xl hover:bg-black/20 transition-all"
                  >
                    <Paperclip className="w-5 h-5" />
                    <div className="flex-1 min-w-0">
                       <p className="text-sm font-medium truncate">{msg.fileName}</p>
                       <p className="text-[10px] opacity-70">Google Drive File</p>
                    </div>
                  </a>
                ) : (
                  <p className="text-[15px] leading-relaxed break-words">{msg.content}</p>
                )}
                <div className="absolute bottom-1 right-2 flex items-center gap-1">
                   <span className={cn(
                     "text-[10px]",
                     isMe ? "text-white/70" : "text-gray-400"
                   )}>
                     {msg.createdAt && new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </span>
                   {isMe && (
                     msg.isRead ? <CheckCheck className="w-3 h-3 text-white/90" /> : <Check className="w-3 h-3 text-white/70" />
                   )}
                </div>
                
                {/* Reactions Popup Placeholder */}
              </div>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[var(--color-tg-bg)] flex items-end gap-2 glass-morphism z-10 pb-[env(safe-area-inset-bottom, 16px)]">
        <button 
          onClick={() => setShowDrive(!showDrive)}
          className={cn(
            "p-3 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors",
            showDrive ? "text-tg-blue" : "text-tg-text-secondary"
          )}
        >
          <Paperclip className="w-6 h-6" />
        </button>
        <div className="flex-1 bg-gray-100 dark:bg-zinc-800 rounded-[24px] pr-2 flex items-end min-h-[48px] max-h-[150px]">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Message"
            className="flex-1 bg-transparent border-none focus:ring-0 py-3 px-4 resize-none min-h-[48px] text-[15px]"
            rows={1}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${Math.min(target.scrollHeight, 150)}px`;
            }}
          />
          <button className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors text-tg-text-secondary">
            <Smile className="w-6 h-6" />
          </button>
        </div>
        <AnimatePresence mode="wait">
          {inputText.trim() ? (
            <motion.button
              key="send"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              onClick={() => handleSendMessage()}
              className="w-12 h-12 bg-tg-blue hover:bg-tg-blue-light text-white rounded-full flex items-center justify-center transition-all shadow-md active:scale-90"
            >
              <Send className="w-5 h-5 ml-0.5" />
            </motion.button>
          ) : (
            <motion.div
              key="media"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="flex gap-1"
            >
              <button className="w-12 h-12 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 text-tg-blue rounded-full flex items-center justify-center transition-all">
                <Mic className="w-6 h-6" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showDrive && (
          <motion.div
            initial={{ y: 300 }}
            animate={{ y: 0 }}
            exit={{ y: 300 }}
            className="absolute bottom-0 left-0 right-0 h-[400px] z-20 shadow-2xl rounded-t-[32px] overflow-hidden border-t border-gray-200 dark:border-zinc-800"
          >
            <DriveIntegration 
              onClose={() => setShowDrive(false)} 
              onSelectFile={handleSendDriveFile} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
