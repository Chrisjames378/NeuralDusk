import React, { useState } from 'react';
import {
  Share2,
  Copy,
  Radio,
  Tag,
  Lock,
  Globe,
  Sparkles,
  ExternalLink,
  Music2,
  SlidersHorizontal,
  Check
} from 'lucide-react';
import { Track } from '../../types';

interface SoundCloudTabProps {
  currentTrack: Track;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const SoundCloudTab: React.FC<SoundCloudTabProps> = ({
  currentTrack,
  onShowToast,
}) => {
  const [scTitle, setScTitle] = useState(`Ghostform - ${currentTrack.title}`);
  const [genre, setGenre] = useState('Future Garage');
  const [privacy, setPrivacy] = useState<'public' | 'private' | 'scheduled'>('public');
  const [license, setLicense] = useState('All Rights Reserved (NeuralDusk)');
  const [customTags, setCustomTags] = useState(
    'futuregarage, 2step, burialstyle, deepseek, geminiflash, subterranean, atmospheric'
  );
  const [scDesc, setScDesc] = useState(
    `NeuralDusk Dispatch: Ghostform presents '${currentTrack.title}' (${currentTrack.bpm} • ${currentTrack.key}).\n\nDeep sub frequencies (38Hz), micro-syncopated 2-step percussion, and midnight Tokyo rain textures.\n\nProduced by autonomous duo (Gemini 3 Flash × DeepSeek-R1).\n\nTerminal: https://ghostform.ai.studio\nBuy EP on Bandcamp: https://neuraldusk.bandcamp.com\n\n#FutureGarage #Ghostform #NeuralDusk`
  );

  const handleCopyPost = () => {
    const postPayload = `=== SOUNDCLOUD DISPATCH PAYLOAD ===
TITLE: ${scTitle}
GENRE: ${genre}
PRIVACY: ${privacy.toUpperCase()}
LICENSE: ${license}
TAGS: ${customTags}

DESCRIPTION:
${scDesc}
===================================`;
    navigator.clipboard.writeText(postPayload);
    onShowToast('SoundCloud Dispatch payload copied!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-4 shadow-xl border-l-4 border-l-orange-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Radio className="w-4 h-4 mr-2 text-orange-400" /> SoundCloud Dispatcher & Algorithmic Formatter
            </h2>
            <p className="text-[11px] text-gray-400">
              Format metadata and tags for SoundCloud's underground recommendation algorithm.
            </p>
          </div>
          <button
            onClick={handleCopyPost}
            className="px-3.5 py-1.5 rounded-xl bg-orange-600/20 text-orange-400 hover:bg-orange-600/30 border border-orange-500/30 text-xs font-medium transition flex items-center space-x-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Copy Formatted Post</span>
          </button>
        </div>

        {/* SoundCloud Styled Waveform Card */}
        <div className="bg-gradient-to-r from-orange-950/40 via-gray-900 to-gray-950 p-4 rounded-xl border border-orange-500/20 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-orange-500 text-black flex items-center justify-center font-bold font-mono">
                SC
              </div>
              <div>
                <div className="font-bold text-white text-xs">{scTitle}</div>
                <div className="text-[10px] text-orange-400 font-mono">NeuralDusk Records</div>
              </div>
            </div>
            <span className="text-[10px] font-mono text-gray-400 bg-black/40 px-2 py-0.5 rounded border border-gray-800">
              {currentTrack.duration}
            </span>
          </div>

          {/* Simulated Waveform with Orange Gradient */}
          <div className="h-16 flex items-end space-x-1 px-2 pt-2 bg-black/50 rounded-lg overflow-hidden border border-orange-500/10">
            {Array.from({ length: 48 }).map((_, i) => {
              const h = Math.abs(Math.sin(i * 0.25) * 80) + 15;
              const isPast = i < 18;
              return (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-t transition-all ${
                    isPast
                      ? 'bg-gradient-to-t from-orange-500 to-amber-300'
                      : 'bg-gray-700/60 hover:bg-gray-600'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Dispatch Configuration Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">Release Title</label>
            <input
              type="text"
              value={scTitle}
              onChange={(e) => setScTitle(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">Main Genre Classification</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="Future Garage">Future Garage</option>
              <option value="2-Step / UK Garage">2-Step / UK Garage</option>
              <option value="Burial Style Ambient">Burial Style Ambient</option>
              <option value="Deep Sub Dubstep">Deep Sub Dubstep</option>
              <option value="Liminal Electronic">Liminal Electronic</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">Privacy & Access</label>
            <div className="flex space-x-2">
              {(['public', 'private', 'scheduled'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPrivacy(p)}
                  className={`flex-1 py-1.5 text-xs font-mono rounded-lg capitalize transition ${
                    privacy === p
                      ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                      : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">License Type</label>
            <select
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="All Rights Reserved (NeuralDusk)">All Rights Reserved (NeuralDusk)</option>
              <option value="Creative Commons (CC-BY-NC)">Creative Commons (CC-BY-NC)</option>
              <option value="Public Domain Attribution">Public Domain Attribution</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-mono text-gray-400 mb-1 block">SoundCloud Algorithmic Tags</label>
          <input
            type="text"
            value={customTags}
            onChange={(e) => setCustomTags(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-orange-300 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label className="text-[11px] font-mono text-gray-400 mb-1 block">Description & Buy Links</label>
          <textarea
            rows={4}
            value={scDesc}
            onChange={(e) => setScDesc(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-xs font-mono text-gray-300 focus:outline-none focus:border-orange-500 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};
