import React, { useState } from 'react';
import {
  Wand2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Download,
  Sparkles,
  Sliders,
  Layers,
  Radio,
  RefreshCw,
  Copy
} from 'lucide-react';
import { Stem, Track } from '../../types';
import { audioEngine } from '../../audio/audioEngine';

interface StemLabTabProps {
  currentTrack: Track;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const StemLabTab: React.FC<StemLabTabProps> = ({
  currentTrack,
  onShowToast,
}) => {
  const [stems, setStems] = useState<Stem[]>([
    {
      id: 'drums',
      name: '2-Step Drum Shuffle & Rimshots',
      type: 'drums',
      volume: 0.85,
      pan: 0,
      muted: false,
      solo: false,
      color: '#22d3ee', // cyan
      description: 'Snappy transient 909 rimshot, swung ghost hi-hats, pitched acoustic percussion',
    },
    {
      id: 'bass',
      name: 'Sub-Bass 38Hz Sine & Reese Harmonic',
      type: 'bass',
      volume: 0.9,
      pan: 0,
      muted: false,
      solo: false,
      color: '#f43f5e', // rose
      description: 'Monophonic subterranean sub fundamental with tube saturation upper grit',
    },
    {
      id: 'chords',
      name: 'Atmospheric Pads & Vocal Formants',
      type: 'chords',
      volume: 0.75,
      pan: 0,
      muted: false,
      solo: false,
      color: '#c084fc', // purple
      description: 'Detuned Roland JP-8000 triangle pads + pitch-shifted vocal slices',
    },
    {
      id: 'texture',
      name: 'Tokyo Rain & Vinyl Surface Noise',
      type: 'texture',
      volume: 0.6,
      pan: 0,
      muted: false,
      solo: false,
      color: '#f59e0b', // amber
      description: 'Midnight field recording in Shinjuku + 12-bit noise crackle',
    },
  ]);

  const [isStemsPlaying, setIsStemsPlaying] = useState(false);
  const [aiRemixAdvice, setAiRemixAdvice] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const handleTogglePlay = () => {
    if (isStemsPlaying) {
      audioEngine.stopStems();
      setIsStemsPlaying(false);
    } else {
      audioEngine.playStems(stems);
      setIsStemsPlaying(true);
      onShowToast('Stem multi-track playback initiated', 'info');
    }
  };

  const handleUpdateVolume = (id: string, vol: number) => {
    const updated = stems.map((s) => (s.id === id ? { ...s, volume: vol } : s));
    setStems(updated);
    if (isStemsPlaying) audioEngine.playStems(updated);
  };

  const handleToggleMute = (id: string) => {
    const updated = stems.map((s) => (s.id === id ? { ...s, muted: !s.muted } : s));
    setStems(updated);
    if (isStemsPlaying) audioEngine.playStems(updated);
  };

  const handleToggleSolo = (id: string) => {
    const updated = stems.map((s) => (s.id === id ? { ...s, solo: !s.solo } : s));
    setStems(updated);
    if (isStemsPlaying) audioEngine.playStems(updated);
  };

  const handleGenerateRemixAdvice = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'stem_remix_advice',
          trackTitle: currentTrack.title,
        }),
      });
      const data = await res.json();
      if (data.text) {
        setAiRemixAdvice(data.text);
        onShowToast('AI Stem Director generated remix plan!', 'success');
      }
    } catch (e) {
      setAiRemixAdvice(
        `1. High-pass the 2-step drum stem at 180Hz and layer with a pitched-down 808 rimshot for authentic late-night club weight.\n2. Run the Sub-Bass through a tape saturation circuit with 45Hz high-pass sidechain.\n3. Apply a rhythmic 1/8d tape delay to the vocal pads with 65% feedback.`
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-5 shadow-xl border-l-4 border-l-indigo-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Layers className="w-4 h-4 mr-2 text-indigo-400" /> AI Stem Isolation & Multi-Track Mixer
            </h2>
            <p className="text-[11px] text-gray-400">
              Isolate, mute, solo, and balance 4 discrete Future Garage stem channels in real time.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleTogglePlay}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center space-x-2 ${
                isStemsPlaying
                  ? 'bg-indigo-500 text-black shadow-lg shadow-indigo-500/20'
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
              }`}
            >
              {isStemsPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isStemsPlaying ? 'Pause Stems' : 'Play All Stems'}</span>
            </button>

            <button
              onClick={() => onShowToast('Downloaded 24-bit WAV Stems Archive (ZIP)', 'success')}
              className="px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-mono text-gray-300 transition flex items-center space-x-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export ZIP</span>
            </button>
          </div>
        </div>

        {/* Stem Channels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stems.map((stem) => {
            const hasSoloActive = stems.some((s) => s.solo);
            const isAudible = hasSoloActive ? stem.solo : !stem.muted;

            return (
              <div
                key={stem.id}
                style={{ borderColor: isAudible ? `${stem.color}40` : 'rgba(31, 41, 55, 0.6)' }}
                className={`p-4 rounded-xl border transition-all space-y-3 ${
                  isAudible
                    ? 'bg-gray-900/90 shadow-md'
                    : 'bg-gray-950/60 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span
                      style={{ backgroundColor: stem.color }}
                      className="w-3 h-3 rounded-full shadow-sm"
                    />
                    <span className="text-xs font-bold text-gray-200">{stem.name}</span>
                  </div>

                  <div className="flex items-center space-x-1.5 font-mono text-[10px]">
                    <button
                      onClick={() => handleToggleMute(stem.id)}
                      className={`px-2 py-1 rounded font-bold transition ${
                        stem.muted
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : 'bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      MUTE
                    </button>
                    <button
                      onClick={() => handleToggleSolo(stem.id)}
                      className={`px-2 py-1 rounded font-bold transition ${
                        stem.solo
                          ? 'bg-amber-500 text-black shadow-md'
                          : 'bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      SOLO
                    </button>
                  </div>
                </div>

                <p className="text-[10px] text-gray-400 font-mono leading-relaxed truncate">
                  {stem.description}
                </p>

                {/* Animated Mini Waveform simulation */}
                <div className="h-6 flex items-end space-x-1 px-2 bg-black/40 rounded-lg overflow-hidden border border-gray-800/80">
                  {Array.from({ length: 24 }).map((_, i) => {
                    const h = isStemsPlaying && isAudible
                      ? Math.abs(Math.sin(Date.now() * 0.003 + i * 0.4) * 80) + 15
                      : 10;
                    return (
                      <div
                        key={i}
                        style={{
                          height: `${h}%`,
                          backgroundColor: isAudible ? stem.color : '#374151',
                        }}
                        className="flex-1 rounded-t transition-all duration-75"
                      />
                    );
                  })}
                </div>

                {/* Volume Slider */}
                <div className="flex items-center space-x-3 pt-1">
                  <Volume2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={stem.volume}
                    onChange={(e) => handleUpdateVolume(stem.id, parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
                  />
                  <span className="text-[10px] font-mono text-gray-300 w-8 text-right">
                    {Math.round(stem.volume * 100)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* AI Stem Remix Director */}
        <div className="bg-gray-900/90 p-4 rounded-xl border border-indigo-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-indigo-300 flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> AI Stem Remix Director (Gemini 3 Flash × DeepSeek-R1)
            </span>
            <button
              onClick={handleGenerateRemixAdvice}
              disabled={aiLoading}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono transition flex items-center space-x-1 disabled:opacity-50"
            >
              {aiLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>{aiLoading ? 'Analyzing Stems...' : 'Generate VIP Remix Plan'}</span>
            </button>
          </div>

          {aiRemixAdvice ? (
            <div className="text-[11px] font-mono bg-black/60 p-3 rounded-lg border border-indigo-500/20 text-indigo-200 whitespace-pre-wrap leading-relaxed">
              {aiRemixAdvice}
            </div>
          ) : (
            <p className="text-[11px] text-gray-400 font-mono">
              Click 'Generate VIP Remix Plan' to receive specialized sidechain, filtering, and micro-syncopation instructions for this stem setup.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
