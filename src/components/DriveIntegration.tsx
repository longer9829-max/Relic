import React, { useState } from 'react';
import { 
  Folder, 
  File, 
  Loader2, 
  ArrowLeft, 
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './AuthProvider';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  webViewLink: string;
}

interface DriveIntegrationProps {
  onSelectFile: (file: DriveFile) => void;
  onClose: () => void;
}

export const DriveIntegration: React.FC<DriveIntegrationProps> = ({ onSelectFile, onClose }) => {
  const { accessToken: cachedToken } = useAuth();
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');

  const fetchFiles = async (folderId: string = 'root') => {
    setLoading(true);
    try {
      // In a real app, you'd get the token from AuthProvider or refresh it
      // Using a placeholder for now since token management is complex in this environment
      const token = cachedToken; 
      if (!token) throw new Error('Not authenticated with Google');

      const response = await fetch(
        `https://www.googleapis.com/drive/v3/files?q='${folderId}' in parents and trashed = false&fields=files(id, name, mimeType, webViewLink)&pageSize=20`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const data = await response.json();
      setFiles(data.files || []);
      setCurrentFolderId(folderId);
    } catch (error) {
      console.error('Drive fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchFiles();
  }, []);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 overflow-hidden">
      <div className="p-4 border-b border-gray-100 dark:border-zinc-800 flex items-center gap-3">
        {currentFolderId !== 'root' && (
          <button onClick={() => fetchFiles('root')} className="p-2 hover:bg-black/5 rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <h3 className="font-semibold">Google Drive</h3>
        <span className="flex-1" />
        <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full text-gray-400">
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-6 h-6 animate-spin text-tg-blue" />
          </div>
        ) : (
          <div className="space-y-1">
            {files.map(file => {
              const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
              return (
                <button
                  key={file.id}
                  onClick={() => isFolder ? fetchFiles(file.id) : onSelectFile(file)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all text-left"
                >
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    isFolder ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600" : "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
                  )}>
                    {isFolder ? <Folder className="w-5 h-5" /> : <File className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-sm">{file.name}</p>
                    <p className="text-[12px] text-gray-400 truncate">{file.mimeType.split('.').pop()}</p>
                  </div>
                  {isFolder && <ChevronRight className="w-4 h-4 text-gray-300" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Helper for classes
import { cn } from '../lib/utils';
