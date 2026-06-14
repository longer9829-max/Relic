import React from 'react';
import { 
  User, 
  Shield, 
  Bell, 
  Lock, 
  Palette, 
  Globe, 
  Crown,
  ChevronRight,
  LogOut,
  Moon,
  Sun,
  Monitor
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { useTheme } from './ThemeProvider';
import { motion } from 'motion/react';

interface SettingsProps {
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsProps> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const sections = [
    { title: 'Account', icon: User, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Privacy and Security', icon: Lock, color: 'text-red-500', bg: 'bg-red-500/10' },
    { title: 'Notifications', icon: Bell, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { title: 'Appearance', icon: Palette, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'Language', icon: Globe, color: 'text-green-500', bg: 'bg-green-500/10' },
    { title: 'Telegram Premium', icon: Crown, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  ];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950 overflow-hidden">
      <div className="p-4 border-b border-gray-100 dark:border-zinc-800 flex items-center gap-3">
        <h3 className="font-semibold text-lg">Settings</h3>
        <span className="flex-1" />
        <button onClick={onClose} className="text-tg-blue font-medium">Done</button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* User Info */}
        <div className="p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-tg-blue/10 mb-4 overflow-hidden shadow-xl border-4 border-white dark:border-zinc-900">
             {user?.photoURL ? <img src={user.photoURL} className="w-full h-full object-cover" /> : <User className="w-12 h-12 text-tg-blue m-6" />}
          </div>
          <h2 className="text-xl font-bold">{user?.displayName}</h2>
          <p className="text-gray-500">@{user?.username || 'username'}</p>
          <p className="text-gray-400 mt-2 text-sm max-w-xs">{user?.bio || 'Digital pioneer. Building the future.'}</p>
        </div>

        {/* Theme Picker */}
        <div className="px-6 py-4">
          <h4 className="text-[12px] uppercase tracking-wider text-gray-400 font-bold mb-3">Theme</h4>
          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-zinc-900 rounded-2xl">
            {[
              { id: 'light', icon: Sun, label: 'Light' },
              { id: 'dark', icon: Moon, label: 'Dark' },
              { id: 'amoled', icon: Monitor, label: 'AMOLED' },
              { id: 'system', icon: Monitor, label: 'System' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as any)}
                className={cn(
                  "flex-1 flex flex-col items-center gap-1 py-3 rounded-xl transition-all",
                  theme === t.id ? "bg-white dark:bg-zinc-800 shadow-sm text-tg-blue" : "text-gray-500"
                )}
              >
                <t.icon className="w-5 h-5" />
                <span className="text-[10px] uppercase font-bold tracking-tighter">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items */}
        <div className="px-4 py-4 space-y-1">
          {sections.map((item) => (
            <button
              key={item.title}
              className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-100 dark:hover:bg-zinc-900 transition-all group"
            >
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", item.bg)}>
                <item.icon className={cn("w-5 h-5", item.color)} />
              </div>
              <span className="flex-1 text-left font-medium">{item.title}</span>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </button>
          ))}
          
          <button 
            onClick={logout}
            className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-red-500/10 transition-all text-red-500 group"
          >
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center transition-transform group-hover:scale-110">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="flex-1 text-left font-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import { cn } from '../lib/utils';
