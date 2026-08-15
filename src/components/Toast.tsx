import React from 'react';
import { CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'info' | 'error';
  visible: boolean;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'success', visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 transition-all duration-300 transform translate-y-0 opacity-100">
      <div className="bg-gray-900/95 backdrop-blur-md text-white border border-cyan-500/40 px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 text-xs font-mono glow-neon">
        {type === 'success' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
        {type === 'info' && <Sparkles className="w-4 h-4 text-purple-400" />}
        {type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400" />}
        <span className="text-gray-200">{message}</span>
      </div>
    </div>
  );
};
