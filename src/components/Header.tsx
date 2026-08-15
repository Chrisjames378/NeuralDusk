import React from 'react';
import { ExternalLink, Volume2, Play, Pause, Radio, FileText } from 'lucide-react';
import { Track } from '../types';

interface HeaderProps {
  currentTrack: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  masterVolume: number;
  onVolumeChange: (val: number) => void;
  onOpenDocsModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTrack,
  isPlaying,
  onTogglePlay,
  masterVolume,
  onVolumeChange,
  onOpenDocsModal,
}) => {
  return (
    <header className="glass-panel sticky top-0 z-50 border-b border-gray-800/80 px-4 md:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center space-x-3.5">
        <a
          href="https://ghostform.ai.studio"
          target="_blank"
          rel="noopener noreferrer"
          className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-fuchsia-500 text-black font-black text-lg glow-neon hover:scale-105 transition shadow-lg"
          title="Open official Ghostform AI Studio terminal"
        >
          ND
        </a>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-extrabold tracking-wider text-base md:text-lg bg-gradient-to-r from-cyan-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              NEURALDUSK
            </h1>
            <a
              href="https://ghostform.ai.studio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full hover:bg-cyan-500/20 transition flex items-center space-x-1"
            >
              <ExternalLink className="w-2.5 h-2.5" />
              <span>ghostform.ai.studio</span>
            </a>
          </div>
          <p className="text-[11px] text-gray-400 tracking-widest uppercase font-mono">
            Ghostform <span className="text-cyan-400">×</span> (Gemini 3 Flash <span className="text-xs">×</span> DeepSeek-R1)
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3 md:space-x-4">
        {/* Google Docs Export Button */}
        {onOpenDocsModal && (
          <button
            onClick={onOpenDocsModal}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/30 text-xs font-medium font-mono transition shadow-sm"
            title="Export README.md to Google Docs"
          >
            <FileText className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Export to Docs</span>
          </button>
        )}

        {/* Quick Mini Player Bar */}
        <div className="hidden sm:flex items-center space-x-2 bg-gray-900/80 border border-gray-800 rounded-xl px-3 py-1.5">
          <button
            onClick={onTogglePlay}
            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition ${
              isPlaying
                ? 'bg-cyan-500 text-black'
                : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <div className="text-left">
            <div className="text-[11px] font-semibold text-gray-200 max-w-[130px] truncate">
              {currentTrack.title}
            </div>
            <div className="text-[9px] font-mono text-cyan-400">
              {currentTrack.bpm} • {currentTrack.key}
            </div>
          </div>
        </div>

        {/* Volume Slider */}
        <div className="flex items-center space-x-1.5 bg-gray-900/60 border border-gray-800 px-2.5 py-1.5 rounded-xl">
          <Volume2 className="w-3.5 h-3.5 text-gray-400" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={masterVolume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-16 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            title={`Master Volume: ${Math.round(masterVolume * 100)}%`}
          />
        </div>

        {/* Status indicator */}
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
          <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          AUTONOMOUS SYSTEM ONLINE
        </span>
      </div>
    </header>
  );
};
