import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Sliders,
  Volume2,
  Shuffle,
  Music,
  Drum
} from 'lucide-react';
import { SequencerTrack } from '../../types';
import { audioEngine } from '../../audio/audioEngine';

interface SequencerTabProps {
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

const DEFAULT_TRACKS: SequencerTrack[] = [
  {
    id: 'kick',
    name: '909 Sub Kick',
    shortName: 'KICK',
    color: '#22d3ee', // cyan
    steps: [true, false, false, false, false, false, true, false, false, false, true, false, false, false, false, false],
  },
  {
    id: 'snare',
    name: 'Crisp Rim / Snare',
    shortName: 'RIM',
    color: '#f43f5e', // rose
    steps: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
  },
  {
    id: 'closed_hat',
    name: 'Closed Hi-Hat',
    shortName: 'CH',
    color: '#c084fc', // purple
    steps: [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false],
  },
  {
    id: 'open_hat',
    name: 'Open Hi-Hat',
    shortName: 'OH',
    color: '#f59e0b', // amber
    steps: [false, false, false, false, false, false, false, false, false, false, false, false, false, false, true, false],
  },
  {
    id: 'shaker',
    name: 'Ghost Shaker',
    shortName: 'SHK',
    color: '#10b981', // emerald
    steps: [false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true],
  },
  {
    id: 'sub808',
    name: 'Sub 808 Drop',
    shortName: 'SUB',
    color: '#6366f1', // indigo
    steps: [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false],
  },
  {
    id: 'rain_fx',
    name: 'Tokyo Rain Chime',
    shortName: 'RAIN',
    color: '#38bdf8', // sky
    steps: [false, false, false, true, false, false, false, false, false, false, true, false, false, false, false, false],
  },
];

export const SequencerTab: React.FC<SequencerTabProps> = ({ onShowToast }) => {
  const [tracks, setTracks] = useState<SequencerTrack[]>(DEFAULT_TRACKS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [bpm, setBpm] = useState(132);
  const [swing, setSwing] = useState(54); // 54% classic 2-step groove
  const [preset, setPreset] = useState('burial');

  const handleToggleStep = (trackId: string, stepIdx: number) => {
    const updated = tracks.map((t) => {
      if (t.id === trackId) {
        const nextSteps = [...t.steps];
        nextSteps[stepIdx] = !nextSteps[stepIdx];
        return { ...t, steps: nextSteps };
      }
      return t;
    });
    setTracks(updated);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      audioEngine.stopSequencer();
      setIsPlaying(false);
      setCurrentStep(-1);
    } else {
      setIsPlaying(true);
      audioEngine.startSequencer(tracks, bpm, swing, (step) => {
        setCurrentStep(step);
      });
      onShowToast('909 Beat Sequencer running', 'info');
    }
  };

  // Update running sequencer if tracks or bpm changes
  useEffect(() => {
    if (isPlaying) {
      audioEngine.startSequencer(tracks, bpm, swing, (step) => {
        setCurrentStep(step);
      });
    }
  }, [tracks, bpm, swing, isPlaying]);

  useEffect(() => {
    return () => {
      audioEngine.stopSequencer();
    };
  }, []);

  const handleClear = () => {
    setTracks(
      tracks.map((t) => ({
        ...t,
        steps: Array(16).fill(false),
      }))
    );
    onShowToast('Cleared sequencer grid', 'info');
  };

  const handleRandomize = () => {
    setTracks(
      tracks.map((t) => ({
        ...t,
        steps: Array.from({ length: 16 }, () => Math.random() > 0.7),
      }))
    );
    onShowToast('Randomized 2-step groove pattern', 'success');
  };

  const handleLoadPreset = (name: string) => {
    setPreset(name);
    if (name === 'burial') {
      setBpm(130);
      setSwing(58);
      setTracks([
        { ...tracks[0], steps: [true, false, false, false, false, false, true, false, false, false, true, false, false, false, false, false] },
        { ...tracks[1], steps: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false] },
        { ...tracks[2], steps: [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false] },
        { ...tracks[3], steps: [false, false, false, false, false, false, false, false, false, false, false, false, false, false, true, false] },
        { ...tracks[4], steps: [false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true] },
        { ...tracks[5], steps: [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false] },
        { ...tracks[6], steps: [false, false, false, true, false, false, false, false, false, false, true, false, false, false, false, false] },
      ]);
    } else if (name === 'speedgarage') {
      setBpm(138);
      setSwing(45);
      setTracks([
        { ...tracks[0], steps: [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false] }, // 4x4 kick
        { ...tracks[1], steps: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false] },
        { ...tracks[2], steps: [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false] }, // offbeat hat
        { ...tracks[3], steps: [false, false, false, false, false, false, false, false, false, false, false, false, true, false, false, false] },
        { ...tracks[4], steps: [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true] },
        { ...tracks[5], steps: [false, false, true, false, false, true, false, false, false, false, true, false, false, true, false, false] },
        { ...tracks[6], steps: [false, false, false, false, true, false, false, false, false, false, false, false, false, false, false, false] },
      ]);
    } else if (name === 'halftime') {
      setBpm(140);
      setSwing(62);
      setTracks([
        { ...tracks[0], steps: [true, false, false, false, false, false, false, false, false, false, true, false, false, false, false, false] },
        { ...tracks[1], steps: [false, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false] }, // half time snare
        { ...tracks[2], steps: [true, true, false, true, true, false, true, true, false, true, true, false, true, true, false, true] },
        { ...tracks[3], steps: [false, false, false, false, false, false, false, true, false, false, false, false, false, false, false, false] },
        { ...tracks[4], steps: [false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true] },
        { ...tracks[5], steps: [true, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false] },
        { ...tracks[6], steps: [false, false, true, false, false, false, false, false, false, false, false, true, false, false, false, false] },
      ]);
    }
    onShowToast(`Loaded preset: ${name.toUpperCase()}`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-5 shadow-xl border-l-4 border-l-rose-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Drum className="w-4 h-4 mr-2 text-rose-400" /> 909 & 2-Step Beat Sequencer
            </h2>
            <p className="text-[11px] text-gray-400">
              Authentic 16-step grid with micro-timing swing, sub drops, ghost rimshots, and live Web Audio synthesis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleTogglePlay}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center space-x-2 ${
                isPlaying
                  ? 'bg-rose-500 text-black shadow-lg shadow-rose-500/20'
                  : 'bg-gray-800 hover:bg-gray-700 text-white'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Stop Pattern' : 'Start Sequencer'}</span>
            </button>

            <button
              onClick={handleRandomize}
              className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono transition"
              title="Randomize groove"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleClear}
              className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono transition"
              title="Clear grid"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Global Controls & Presets */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-900/80 p-3.5 rounded-xl border border-gray-800">
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-gray-400">Tempo (BPM)</span>
              <span className="text-cyan-400 font-bold">{bpm} BPM</span>
            </div>
            <input
              type="range"
              min="120"
              max="148"
              value={bpm}
              onChange={(e) => setBpm(parseInt(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-gray-400">2-Step Swing %</span>
              <span className="text-purple-400 font-bold">{swing}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="75"
              value={swing}
              onChange={(e) => setSwing(parseInt(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-mono text-gray-400 block">Preset Grooves</span>
            <div className="flex space-x-1.5">
              <button
                onClick={() => handleLoadPreset('burial')}
                className={`flex-1 py-1 text-[10px] font-mono rounded transition ${
                  preset === 'burial'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                Burial
              </button>
              <button
                onClick={() => handleLoadPreset('speedgarage')}
                className={`flex-1 py-1 text-[10px] font-mono rounded transition ${
                  preset === 'speedgarage'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                Speed 4x4
              </button>
              <button
                onClick={() => handleLoadPreset('halftime')}
                className={`flex-1 py-1 text-[10px] font-mono rounded transition ${
                  preset === 'halftime'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                Half-Time
              </button>
            </div>
          </div>
        </div>

        {/* Step Indicator Header */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[600px] space-y-2">
            {/* Step numbers header */}
            <div className="flex items-center space-x-1.5 pl-28 pr-2">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 text-center font-mono text-[9px] py-0.5 rounded transition ${
                    currentStep === i
                      ? 'bg-rose-500 text-black font-bold scale-110 shadow-sm shadow-rose-500/50'
                      : i % 4 === 0
                      ? 'text-gray-300 font-semibold'
                      : 'text-gray-600'
                  }`}
                >
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Sequencer Track Rows */}
            {tracks.map((trk) => (
              <div key={trk.id} className="flex items-center space-x-1.5">
                {/* Track label button (click to audition sound) */}
                <button
                  onClick={() => audioEngine.triggerDrumSound(trk.id)}
                  style={{ borderLeftColor: trk.color }}
                  className="w-28 text-left px-2.5 py-2 rounded-lg bg-gray-900/90 border-l-2 border-gray-800 hover:bg-gray-800 transition shrink-0 group flex items-center justify-between"
                  title="Click to audition drum sound"
                >
                  <span className="text-[11px] font-mono font-bold text-gray-200 truncate">
                    {trk.shortName}
                  </span>
                  <Volume2 className="w-3 h-3 text-gray-500 group-hover:text-cyan-400" />
                </button>

                {/* 16 Step Buttons */}
                <div className="flex-1 flex items-center space-x-1.5">
                  {trk.steps.map((isActive, stepIdx) => {
                    const isCurrent = currentStep === stepIdx;
                    const isBarStart = stepIdx % 4 === 0;

                    return (
                      <button
                        key={stepIdx}
                        onClick={() => handleToggleStep(trk.id, stepIdx)}
                        style={{
                          backgroundColor: isActive ? trk.color : isBarStart ? '#1f293d' : '#111827',
                          borderColor: isCurrent ? '#ffffff' : isActive ? trk.color : 'transparent',
                        }}
                        className={`flex-1 h-9 rounded-lg border transition-all duration-75 flex items-center justify-center relative ${
                          isCurrent ? 'ring-2 ring-white scale-105 z-10' : ''
                        } ${isActive ? 'shadow-sm text-black font-bold' : 'hover:bg-gray-700'}`}
                      >
                        {isActive && <div className="w-1.5 h-1.5 rounded-full bg-black/60" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
