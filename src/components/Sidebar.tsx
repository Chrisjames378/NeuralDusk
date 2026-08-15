import React, { useState } from 'react';
import {
  Globe,
  ExternalLink,
  Disc,
  Upload,
  Brain,
  Wand2,
  Send,
  Volume2,
  Play,
  Check,
  Copy,
  Sparkles,
  RefreshCw,
  FileText
} from 'lucide-react';
import { Track } from '../types';

interface SidebarProps {
  tracks: Track[];
  currentTrackIndex: number;
  isPlaying: boolean;
  onSelectTrack: (index: number) => void;
  onUploadCustomAudio: (file: File) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onOpenDocsModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  tracks,
  currentTrackIndex,
  isPlaying,
  onSelectTrack,
  onUploadCustomAudio,
  onShowToast,
  onOpenDocsModal,
}) => {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<'lore' | 'custom'>('lore');
  const [customInput, setCustomInput] = useState('');
  const [isRealGemini, setIsRealGemini] = useState(false);

  const currentTrack = tracks[currentTrackIndex] || tracks[0];

  const handleGenerateAiLore = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'track_lore',
          trackTitle: currentTrack.title,
          bpm: currentTrack.bpm,
          key: currentTrack.key,
        }),
      });
      const data = await res.json();
      if (data.text) {
        setAiResponse(data.text);
        setIsRealGemini(Boolean(data.isRealAI));
        onShowToast('AI Duo Co-Pilot synthesized track lore!', 'success');
      }
    } catch (e) {
      setAiResponse(
        `[GHOSTFORM DUAL-AI SYNTHESIS]\n• Sonic Frequency: Sub-bass resonance calibrated to 38.4Hz with pitch-shifted rain textures sampled from midnight Tokyo alleyways.\n• DeepSeek-R1 Syncopation: Dynamic 2-step percussion with 58% groove swing and micro-timing ghost notes.\n• Gemini 3 Flash Spectral Balancing: Algorithmic 4.2s reverb decay on vocal formants.`
      );
      onShowToast('Generated offline sonic lore', 'info');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSendCustomPrompt = async () => {
    if (!customInput.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ask_copilot',
          trackTitle: currentTrack.title,
          bpm: currentTrack.bpm,
          key: currentTrack.key,
          customPrompt: customInput,
        }),
      });
      const data = await res.json();
      if (data.text) {
        setAiResponse(data.text);
        setIsRealGemini(Boolean(data.isRealAI));
        onShowToast('Ghostform Co-Pilot responded', 'success');
      }
    } catch (e) {
      setAiResponse(
        `Ghostform analysis: For '${customInput}', apply high-pass sidechain at 45Hz and vintage 12-bit sampler distortion.`
      );
    } finally {
      setAiLoading(false);
      setCustomInput('');
    }
  };

  const handleCopyAiResponse = () => {
    if (!aiResponse) return;
    navigator.clipboard.writeText(aiResponse);
    onShowToast('Copied AI response to clipboard!', 'success');
  };

  return (
    <aside className="space-y-6">
      {/* Domain & Hub Status Panel */}
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-3 border-l-4 border-l-cyan-500 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wider text-cyan-400 uppercase font-mono flex items-center">
            <Globe className="w-3.5 h-3.5 mr-1.5" /> Official Hub Link
          </h2>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center space-x-1">
            <span className="w-1 h-1 rounded-full bg-emerald-400"></span>
            <span>Synced</span>
          </span>
        </div>
        <div className="bg-gray-900/90 p-3 rounded-xl border border-gray-800 flex items-center justify-between">
          <div className="truncate text-xs font-mono text-gray-300">ghostform.ai.studio</div>
          <a
            href="https://ghostform.ai.studio"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs transition flex items-center space-x-1 shadow-md shadow-cyan-500/20"
          >
            <span>Visit</span>
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>
        </div>

        {/* Export README to Google Docs Card */}
        {onOpenDocsModal && (
          <button
            onClick={onOpenDocsModal}
            className="w-full mt-2 p-2.5 rounded-xl bg-blue-950/40 hover:bg-blue-900/40 border border-blue-500/30 text-blue-300 text-xs font-mono flex items-center justify-between transition group"
          >
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-400 group-hover:scale-110 transition" />
              <span className="font-semibold">Export README to Google Docs</span>
            </div>
            <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/30">
              Drive Sync
            </span>
          </button>
        )}
      </div>

      {/* Track Library Panel */}
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xs md:text-sm font-semibold tracking-wider text-gray-300 uppercase flex items-center">
            <Disc className="w-4 h-4 mr-2 text-cyan-400" /> Ghostform Master Catalog
          </h2>
          <span className="text-xs font-mono bg-gray-800 px-2 py-0.5 rounded text-gray-400">
            {tracks.length} Tracks
          </span>
        </div>

        <div className="space-y-2.5">
          {tracks.map((trk, idx) => {
            const isActive = idx === currentTrackIndex;
            return (
              <div
                key={trk.id}
                onClick={() => onSelectTrack(idx)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                  isActive
                    ? 'bg-cyan-500/10 border-cyan-500/50 text-white shadow-md shadow-cyan-500/5'
                    : 'bg-gray-900/40 border-gray-800/80 text-gray-400 hover:border-gray-700 hover:text-gray-200'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono shrink-0 transition ${
                      isActive
                        ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/30'
                        : 'bg-gray-800 text-gray-300 group-hover:bg-gray-700'
                    }`}
                  >
                    0{idx + 1}
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold truncate text-gray-200">{trk.title}</div>
                    <div className="text-[10px] text-gray-500 font-mono">
                      {trk.bpm} • {trk.key} • {trk.duration}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-mono ml-2 shrink-0">
                  {isActive && isPlaying ? (
                    <Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" />
                  ) : (
                    <Play className="w-3.5 h-3.5 opacity-30 group-hover:opacity-70 transition" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Audio Uploader */}
        <div className="pt-2 border-t border-gray-800">
          <label className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-700 hover:border-cyan-500/50 rounded-xl cursor-pointer bg-gray-900/50 hover:bg-gray-800/50 transition group">
            <div className="flex items-center space-x-2 text-xs md:text-sm text-gray-400 group-hover:text-cyan-300 font-medium">
              <Upload className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition" />
              <span>Load Custom Audio (.mp3/.wav)</span>
            </div>
            <input
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  onUploadCustomAudio(e.target.files[0]);
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* AI Duo Co-Pilot Panel */}
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-4 border-l-4 border-l-purple-500 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xs md:text-sm font-semibold tracking-wider text-gray-300 uppercase flex items-center">
            <Brain className="w-4 h-4 mr-2 text-purple-400" /> AI Duo Co-Pilot
          </h2>
          <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 flex items-center space-x-1">
            <Sparkles className="w-2.5 h-2.5" />
            <span>Gemini 3 Flash × DeepSeek-R1</span>
          </span>
        </div>
        <p className="text-[11px] text-gray-400 leading-relaxed">
          Generate underground sonic lore, track stories, 2-step syncopation breakdowns, and atmospheric descriptions calibrated for Future Garage.
        </p>

        <div className="flex space-x-2">
          <button
            onClick={() => setAiMode('lore')}
            className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition ${
              aiMode === 'lore'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-gray-400 bg-gray-900/60 hover:text-gray-200'
            }`}
          >
            Track Lore
          </button>
          <button
            onClick={() => setAiMode('custom')}
            className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition ${
              aiMode === 'custom'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-gray-400 bg-gray-900/60 hover:text-gray-200'
            }`}
          >
            Ask Co-Pilot
          </button>
        </div>

        {aiMode === 'lore' ? (
          <button
            onClick={handleGenerateAiLore}
            disabled={aiLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 font-semibold text-xs text-white shadow-lg shadow-purple-900/30 transition flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {aiLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin text-purple-200" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span>{aiLoading ? 'Synthesizing Atmospheric Lore...' : 'Generate AI Track Lore & SEO'}</span>
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex space-x-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendCustomPrompt()}
                placeholder="Ask about 2-step swing, sub 38Hz, dub delays..."
                className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-purple-500"
              />
              <button
                onClick={handleSendCustomPrompt}
                disabled={aiLoading || !customInput.trim()}
                className="px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {aiResponse && (
          <div className="relative text-[11px] font-mono bg-gray-900/90 p-3.5 rounded-xl border border-purple-500/30 text-purple-200 max-h-48 overflow-y-auto space-y-2">
            <div className="flex items-center justify-between text-[10px] text-gray-400 border-b border-gray-800 pb-1">
              <span className="flex items-center space-x-1 text-purple-400">
                <Sparkles className="w-3 h-3" />
                <span>{isRealGemini ? 'Gemini 3.7 Flash Live' : 'Ghostform Engine'}</span>
              </span>
              <button
                onClick={handleCopyAiResponse}
                className="hover:text-white flex items-center space-x-1"
                title="Copy response"
              >
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </button>
            </div>
            <div className="whitespace-pre-wrap leading-relaxed">{aiResponse}</div>
          </div>
        )}
      </div>
    </aside>
  );
};
