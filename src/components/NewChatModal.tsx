import React, { useState } from 'react';
import { 
  X, 
  Search, 
  User as UserIcon, 
  MessageSquare,
  Users,
  Megaphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from './AuthProvider';
import { User, Chat } from '../types';

interface NewChatModalProps {
  onClose: () => void;
  onChatCreated: (chat: Chat) => void;
}

export const NewChatModal: React.FC<NewChatModalProps> = ({ onClose, onChatCreated }) => {
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, 'users'),
        where('displayName', '>=', searchQuery),
        where('displayName', '<=', searchQuery + '\uf8ff')
      );
      const snapshot = await getDocs(q);
      const users = snapshot.docs
        .map(doc => doc.data() as User)
        .filter(u => u.uid !== currentUser?.uid);
      setSearchResults(users);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const createChat = async (targetUser: User) => {
    if (!currentUser) return;
    setLoading(true);
    try {
      // Check if chat already exists
      const q = query(
        collection(db, 'chats'),
        where('participants', 'array-contains', currentUser.uid),
        where('type', '==', 'private')
      );
      const snapshot = await getDocs(q);
      const existingChat = snapshot.docs.find(doc => {
        const data = doc.data();
        return data.participants.includes(targetUser.uid);
      });

      if (existingChat) {
        onChatCreated({ id: existingChat.id, ...existingChat.data() } as Chat);
        onClose();
        return;
      }

      // Create new private chat
      const chatData = {
        type: 'private',
        participants: [currentUser.uid, targetUser.uid],
        title: targetUser.displayName,
        photoURL: targetUser.photoURL || null,
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'chats'), chatData);
      onChatCreated({ id: docRef.id, ...chatData } as Chat);
      onClose();
    } catch (error) {
      console.error('Create chat error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-[var(--color-tg-bg)] w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-4 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="text-xl font-display font-semibold">New Message</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search users..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full bg-gray-100 dark:bg-zinc-800 border-none rounded-2xl py-3 pl-11 pr-4 text-[15px] focus:ring-2 focus:ring-tg-blue"
            />
          </div>

          <div className="flex gap-2">
            <button className="flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-tg-blue/10 transition-all border border-transparent hover:border-tg-blue/20">
              <div className="w-12 h-12 bg-tg-blue/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-tg-blue" />
              </div>
              <span className="text-sm font-medium">New Group</span>
            </button>
            <button className="flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-tg-blue/10 transition-all border border-transparent hover:border-tg-blue/20">
              <div className="w-12 h-12 bg-tg-blue/10 rounded-full flex items-center justify-center">
                <Megaphone className="w-6 h-6 text-tg-blue" />
              </div>
              <span className="text-sm font-medium">New Channel</span>
            </button>
          </div>

          <div className="mt-4 space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {loading ? (
              <div className="py-8 flex justify-center">
                <div className="w-6 h-6 border-2 border-tg-blue border-t-transparent rounded-full animate-spin" />
              </div>
            ) : searchResults.length > 0 ? (
              searchResults.map(u => (
                <button 
                  key={u.uid}
                  onClick={() => createChat(u)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all"
                >
                  <div className="w-12 h-12 rounded-full bg-tg-blue-light/20 flex items-center justify-center">
                    {u.photoURL ? <img src={u.photoURL} className="w-full h-full object-cover rounded-full" /> : <UserIcon className="w-6 h-6 text-tg-blue" />}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">{u.displayName}</p>
                    <p className="text-sm text-gray-500">@{u.username || u.uid.slice(0, 8)}</p>
                  </div>
                </button>
              ))
            ) : searchQuery && (
              <p className="text-center py-8 text-gray-500">No users found</p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
