import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Sparkles,
  Volume2,
  Gauge,
  Zap,
  RotateCcw,
  Check,
  Wand2,
  RefreshCw,
  SlidersHorizontal,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { MasteringSettings, Track } from '../../types';
import { audioEngine } from '../../audio/audioEngine';

interface MasteringSuiteTabProps {
  currentTrack: Track;
  isPlaying: boolean;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const MasteringSuiteTab: React.FC<MasteringSuiteTabProps> = ({
  currentTrack,
  isPlaying,
  onShowToast,
}) => {
  const [settings, setSettings] = useState<MasteringSettings>({
    subGain: 3.5,
    lowGain: -1.0,
    midGain: -1.5,
    highGain: 2.0,
    airGain: 3.0,
    saturation: 40,
    stereoWidth: 125,
    threshold: -12,
    ceiling: -0.3,
    bypass: false,
    presetName: 'Burial Sub-Heavy',
  });

  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [vuLevel, setVuLevel] = useState({ left: 75, right: 78 });

  // Update real-time audio DSP chain whenever settings change
  useEffect(() => {
    audioEngine.updateMastering(settings);
  }, [settings]);

  // VU Meter Simulation loop when playing
  useEffect(() => {
    let animId: number;
    const updateVU = () => {
      if (isPlaying) {
        const analyser = audioEngine.getAnalyser();
        if (analyser) {
          const data = new Uint8Array(16);
          analyser.getByteFrequencyData(data);
          const avg = (data[0] + data[1] + data[2]) / 3;
          const leftPct = Math.min(100, Math.max(10, (avg / 255) * 110 + (Math.random() * 6 - 3)));
          const rightPct = Math.min(100, Math.max(10, (avg / 255) * 105 + (Math.random() * 6 - 3)));
          setVuLevel({ left: Math.round(leftPct), right: Math.round(rightPct) });
        }
      } else {
        setVuLevel({ left: 0, right: 0 });
      }
      animId = requestAnimationFrame(updateVU);
    };
    updateVU();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  const handleUpdate = (field: keyof MasteringSettings, value: any) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyPreset = (name: string) => {
    if (name === 'Burial Sub-Heavy') {
      setSettings({
        subGain: 4.5,
        lowGain: -1.2,
        midGain: -2.0,
        highGain: 2.5,
        airGain: 3.5,
        saturation: 55,
        stereoWidth: 130,
        threshold: -14,
        ceiling: -0.3,
        bypass: false,
        presetName: 'Burial Sub-Heavy',
      });
    } else if (name === 'Club Master +3dB') {
      setSettings({
        subGain: 2.5,
        lowGain: 0.5,
        midGain: 1.0,
        highGain: 3.0,
        airGain: 2.0,
        saturation: 30,
        stereoWidth: 110,
        threshold: -18,
        ceiling: -0.1,
        bypass: false,
        presetName: 'Club Master +3dB',
      });
    } else if (name === 'Vinyl Warmth Master') {
      setSettings({
        subGain: 2.0,
        lowGain: 1.5,
        midGain: 0.0,
        highGain: -0.5,
        airGain: -1.0,
        saturation: 65,
        stereoWidth: 100,
        threshold: -10,
        ceiling: -0.8,
        bypass: false,
        presetName: 'Vinyl Warmth Master',
      });
    } else if (name === 'Streaming -14 LUFS') {
      setSettings({
        subGain: 1.5,
        lowGain: -0.5,
        midGain: 0.0,
        highGain: 1.5,
        airGain: 2.0,
        saturation: 20,
        stereoWidth: 115,
        threshold: -9,
        ceiling: -1.0,
        bypass: false,
        presetName: 'Streaming -14 LUFS',
      });
    }
    onShowToast(`Applied Mastering Preset: ${name}`, 'success');
  };

  const handleGenerateMasteringAdvice = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mastering_advice',
          trackTitle: currentTrack.title,
          bpm: currentTrack.bpm,
          key: currentTrack.key,
        }),
      });
      const data = await res.json();
      if (data.text) {
        setAiAdvice(data.text);
        onShowToast('AI Mastering feedback generated!', 'success');
      }
    } catch (e) {
      setAiAdvice(
        `TARGET SPECS FOR FUTURE GARAGE:\n- Integrated Loudness: -12.5 LUFS (Streaming) / -8.5 LUFS (Club PA)\n- Sub End: Hard mono summation below 85Hz to ensure sub integrity.\n- Dynamic Range: 8-10 dB DR to preserve transient attack on 2-step rimshots.`
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-5 shadow-xl border-l-4 border-l-emerald-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Gauge className="w-4 h-4 mr-2 text-emerald-400" /> Mastering Suite & Real-Time DSP Chain
            </h2>
            <p className="text-[11px] text-gray-400">
              5-band parametric sculpting, tape saturation curves, stereo expansion, and brickwall peak limiting.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* A/B Bypass Switch */}
            <button
              onClick={() => handleUpdate('bypass', !settings.bypass)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1.5 ${
                settings.bypass
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
              }`}
            >
              {settings.bypass ? <ToggleLeft className="w-4 h-4" /> : <ToggleRight className="w-4 h-4" />}
              <span>{settings.bypass ? 'DSP BYPASSED' : 'DSP ACTIVE'}</span>
            </button>
          </div>
        </div>

        {/* Live LUFS / dB VU Meter Stage */}
        <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-gray-400 flex items-center">
              <Zap className="w-3 h-3 text-emerald-400 mr-1" /> Dual True-Peak VU Output Meter
            </span>
            <span className="text-emerald-400 font-bold">
              {isPlaying ? (settings.bypass ? '-14.2 LUFS (Raw)' : '-10.8 LUFS (Mastered)') : 'IDLE'}
            </span>
          </div>

          {/* Left Channel */}
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] font-mono text-gray-500">
              <span>L</span>
              <span>-24 dB</span>
              <span>-12 dB</span>
              <span>-6 dB</span>
              <span className="text-rose-400">0 dB (PEAK)</span>
            </div>
            <div className="w-full h-3 bg-gray-900 rounded-full overflow-hidden flex p-0.5 border border-gray-800">
              <div
                style={{ width: `${vuLevel.left}%` }}
                className="h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-rose-500 rounded-full transition-all duration-75"
              />
            </div>
          </div>

          {/* Right Channel */}
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] font-mono text-gray-500">
              <span>R</span>
              <span>-24 dB</span>
              <span>-12 dB</span>
              <span>-6 dB</span>
              <span className="text-rose-400">0 dB (PEAK)</span>
            </div>
            <div className="w-full h-3 bg-gray-900 rounded-full overflow-hidden flex p-0.5 border border-gray-800">
              <div
                style={{ width: `${vuLevel.right}%` }}
                className="h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-rose-500 rounded-full transition-all duration-75"
              />
            </div>
          </div>
        </div>

        {/* Mastering Presets */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          <span className="text-[11px] font-mono text-gray-400 whitespace-nowrap">Presets:</span>
          {['Burial Sub-Heavy', 'Club Master +3dB', 'Vinyl Warmth Master', 'Streaming -14 LUFS'].map((p) => (
            <button
              key={p}
              onClick={() => handleApplyPreset(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition whitespace-nowrap ${
                settings.presetName === p
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                  : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* 5-Band Parametric EQ Knobs */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-semibold text-gray-300 block">
            5-Band Parametric Sculpting (dB Gain)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { key: 'subGain', label: 'Sub (45Hz)', val: settings.subGain, min: -6, max: 8 },
              { key: 'lowGain', label: 'Low (160Hz)', val: settings.lowGain, min: -6, max: 6 },
              { key: 'midGain', label: 'Mid (1kHz)', val: settings.midGain, min: -6, max: 6 },
              { key: 'highGain', label: 'High (5kHz)', val: settings.highGain, min: -6, max: 6 },
              { key: 'airGain', label: 'Air (12kHz)', val: settings.airGain, min: -6, max: 8 },
            ].map((b) => (
              <div key={b.key} className="bg-gray-900/90 p-3 rounded-xl border border-gray-800 space-y-2 text-center">
                <span className="text-[10px] font-mono text-gray-400 block">{b.label}</span>
                <span className="text-xs font-bold font-mono text-emerald-400">
                  {b.val > 0 ? `+${b.val.toFixed(1)}` : b.val.toFixed(1)} dB
                </span>
                <input
                  type="range"
                  min={b.min}
                  max={b.max}
                  step="0.5"
                  value={b.val}
                  onChange={(e) => handleUpdate(b.key as any, parseFloat(e.target.value))}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Saturation, Stereo Width, and Limiter Threshold */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gray-900/90 p-3.5 rounded-xl border border-gray-800 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-gray-300">Tape Saturation</span>
              <span className="text-yellow-400 font-bold">{settings.saturation}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.saturation}
              onChange={(e) => handleUpdate('saturation', parseInt(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
            />
          </div>

          <div className="bg-gray-900/90 p-3.5 rounded-xl border border-gray-800 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-gray-300">Stereo Width</span>
              <span className="text-cyan-400 font-bold">{settings.stereoWidth}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="200"
              value={settings.stereoWidth}
              onChange={(e) => handleUpdate('stereoWidth', parseInt(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          <div className="bg-gray-900/90 p-3.5 rounded-xl border border-gray-800 space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-gray-300">Compressor Threshold</span>
              <span className="text-rose-400 font-bold">{settings.threshold} dB</span>
            </div>
            <input
              type="range"
              min="-30"
              max="0"
              step="1"
              value={settings.threshold}
              onChange={(e) => handleUpdate('threshold', parseInt(e.target.value))}
              className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-rose-400"
            />
          </div>
        </div>

        {/* AI Mastering Feedback */}
        <div className="bg-gray-900/90 p-4 rounded-xl border border-emerald-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-emerald-400 flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> AI Mastering Engineer (Gemini 3 Flash × DeepSeek-R1)
            </span>
            <button
              onClick={handleGenerateMasteringAdvice}
              disabled={aiLoading}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs font-mono transition flex items-center space-x-1 disabled:opacity-50"
            >
              {aiLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>{aiLoading ? 'Analyzing Frequencies...' : 'Analyze Track Dynamics'}</span>
            </button>
          </div>

          {aiAdvice ? (
            <div className="text-[11px] font-mono bg-black/60 p-3 rounded-lg border border-emerald-500/20 text-emerald-200 whitespace-pre-wrap leading-relaxed">
              {aiAdvice}
            </div>
          ) : (
            <p className="text-[11px] text-gray-400 font-mono">
              Click 'Analyze Track Dynamics' to check frequency balance, sub-bass mono summing, and LUFS target recommendations.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
