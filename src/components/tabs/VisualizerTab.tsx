import React, { useRef, useEffect, useState } from 'react';
import {
  Sliders,
  Sparkles,
  Play,
  Pause,
  Circle,
  Download,
  Copy,
  Youtube,
  RotateCcw,
  Volume2,
  Camera,
  Film,
  Layers,
  Wand2,
  Activity,
  Gauge
} from 'lucide-react';
import { Track, VisualizerTheme } from '../../types';
import { audioEngine } from '../../audio/audioEngine';

interface VisualizerTabProps {
  currentTrack: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const VisualizerTab: React.FC<VisualizerTabProps> = ({
  currentTrack,
  isPlaying,
  onTogglePlay,
  onShowToast,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [theme, setTheme] = useState<VisualizerTheme>('cyber');
  const [scenePrompt, setScenePrompt] = useState(
    'Cybernetic Tokyo alleyway during heavy rain, neon reflections, 16:9 widescreen depth, 8k resolution, Unreal Engine 5 render style'
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordCountdown, setRecordCountdown] = useState(10);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [promptLoading, setPromptLoading] = useState(false);

  // Live frequency band telemetry
  const [telemetry, setTelemetry] = useState({
    sub: 0,
    bass: 0,
    mid: 0,
    high: 0,
    air: 0,
  });

  // YouTube Kit State
  const [ytTitle, setYtTitle] = useState(
    `Ghostform - ${currentTrack.title} [NeuralDusk Future Garage Release]`
  );
  const [ytDesc, setYtDesc] = useState(
    `Immerse in the frequencies of Ghostform (Gemini 3 Flash × DeepSeek-R1). Released via NeuralDusk.\nAtmospheric 2-step rhythms, deep sub-bass vibrations, and melancholic ethereal pads.\n\n🎧 Official Terminal: https://ghostform.ai.studio\n🎧 SoundCloud: https://soundcloud.com/neuraldusk\n📦 Bandcamp EP: https://neuraldusk.bandcamp.com\n\n#FutureGarage #2Step #Ghostform #NeuralDusk #DeepSeek #GeminiAI`
  );
  const [ytTags, setYtTags] = useState(
    'future garage, 2-step, ghostform, neuraldusk, deepseek r1, gemini 3 flash, atmospheric electronic music, burial style, UK garage, ambient bass, subterranean dub'
  );

  // Update title when track changes
  useEffect(() => {
    setYtTitle(`Ghostform - ${currentTrack.title} [NeuralDusk Future Garage Release]`);
  }, [currentTrack]);

  // Audio-Linked Canvas visualizer animation loop
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      if (canvas.parentElement) {
        // Set high resolution matching display pixel ratio
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
      }
    };
    resize();
    window.addEventListener('resize', resize);

    // High resolution audio frequency and time domain buffers (512 fftSize -> 256 bins)
    const freqData = new Uint8Array(256);
    const timeData = new Uint8Array(256);
    const peakCaps = new Float32Array(64).fill(0);

    // Particle system for audio-reactive rain & dust
    const particles: {
      x: number;
      y: number;
      speed: number;
      size: number;
      alpha: number;
      drift: number;
    }[] = [];

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * (canvas.width || 800),
        y: Math.random() * (canvas.height || 450),
        speed: Math.random() * 2.5 + 1.2,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.7 + 0.3,
        drift: (Math.random() - 0.5) * 0.8,
      });
    }

    let frameCount = 0;
    let shockwaveRadius = 0;

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      frameCount++;

      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);

      // Extract real-time frequency data from Web Audio Analyser
      audioEngine.getFrequencyData(freqData);
      audioEngine.getTimeDomainData(timeData);

      // Calculate band metrics
      const metrics = audioEngine.getBandMetrics();
      if (frameCount % 6 === 0) {
        setTelemetry({
          sub: Math.round(metrics.sub * 100),
          bass: Math.round(metrics.bass * 100),
          mid: Math.round(metrics.mid * 100),
          high: Math.round(metrics.high * 100),
          air: Math.round(metrics.air * 100),
        });
      }

      // 1. Background Clear with dynamic radial glow from sub-bass
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, width, height);

      // Ambient radial background pulse linked to sub frequencies
      const subIntensity = metrics.sub;
      const bgGrad = ctx.createRadialGradient(
        width / 2,
        height * 0.45,
        10,
        width / 2,
        height * 0.45,
        width * 0.75
      );

      if (theme === 'cyber') {
        bgGrad.addColorStop(0, `rgba(34, 211, 238, ${0.04 + subIntensity * 0.18})`);
        bgGrad.addColorStop(0.5, `rgba(99, 102, 241, ${0.02 + subIntensity * 0.08})`);
        bgGrad.addColorStop(1, 'rgba(3, 7, 18, 0)');
      } else if (theme === 'aurora') {
        bgGrad.addColorStop(0, `rgba(52, 211, 153, ${0.05 + subIntensity * 0.2})`);
        bgGrad.addColorStop(0.5, `rgba(56, 189, 248, ${0.02 + subIntensity * 0.08})`);
        bgGrad.addColorStop(1, 'rgba(3, 7, 18, 0)');
      } else if (theme === 'monochrome') {
        bgGrad.addColorStop(0, `rgba(255, 255, 255, ${0.03 + subIntensity * 0.12})`);
        bgGrad.addColorStop(0.6, `rgba(148, 163, 184, ${0.01 + subIntensity * 0.04})`);
        bgGrad.addColorStop(1, 'rgba(3, 7, 18, 0)');
      } else if (theme === 'neonrain') {
        bgGrad.addColorStop(0, `rgba(56, 189, 248, ${0.06 + subIntensity * 0.2})`);
        bgGrad.addColorStop(0.5, `rgba(192, 132, 252, ${0.02 + subIntensity * 0.08})`);
        bgGrad.addColorStop(1, 'rgba(3, 7, 18, 0)');
      } else {
        // subterranean
        bgGrad.addColorStop(0, `rgba(244, 63, 94, ${0.06 + subIntensity * 0.22})`);
        bgGrad.addColorStop(0.5, `rgba(139, 92, 246, ${0.02 + subIntensity * 0.08})`);
        bgGrad.addColorStop(1, 'rgba(3, 7, 18, 0)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Perspective Horizon Grid (Subterranean Cyber Grid)
      if (theme === 'subterranean' || theme === 'cyber') {
        ctx.strokeStyle = theme === 'subterranean' ? 'rgba(244, 63, 94, 0.08)' : 'rgba(34, 211, 238, 0.07)';
        ctx.lineWidth = 1;
        const horizon = height * 0.62;

        for (let x = -width; x <= width * 2; x += 45) {
          ctx.beginPath();
          ctx.moveTo(width / 2, horizon);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = horizon; y <= height; y += (height - horizon) / 8) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      }

      // 3. Audio-Reactive Rain / Star Particles
      particles.forEach((p) => {
        // Velocity increases on bass hits
        const speedMultiplier = isPlaying ? 1 + metrics.sub * 2.5 + metrics.bass * 1.5 : 0.8;
        p.y += p.speed * speedMultiplier;
        p.x += p.drift;

        if (p.y > height) {
          p.y = 0;
          p.x = Math.random() * width;
        }

        const pAlpha = p.alpha * (0.4 + metrics.high * 0.6);
        ctx.fillStyle =
          theme === 'cyber'
            ? `rgba(34, 211, 238, ${pAlpha})`
            : theme === 'aurora'
            ? `rgba(52, 211, 153, ${pAlpha})`
            : theme === 'neonrain'
            ? `rgba(56, 189, 248, ${pAlpha})`
            : `rgba(244, 114, 182, ${pAlpha})`;

        const trailLength = isPlaying ? p.size * (2.5 + metrics.sub * 4) : p.size * 2;
        ctx.fillRect(p.x, p.y, p.size, trailLength);
      });

      // 4. Sub-Bass Radial Core Shockwave
      if (metrics.sub > 0.35) {
        shockwaveRadius += (metrics.sub * 8);
        if (shockwaveRadius > width * 0.4) shockwaveRadius = 15;
      } else {
        shockwaveRadius = Math.max(0, shockwaveRadius - 2);
      }

      if (shockwaveRadius > 0) {
        ctx.beginPath();
        ctx.arc(width / 2, height * 0.42, shockwaveRadius, 0, Math.PI * 2);
        ctx.strokeStyle =
          theme === 'cyber'
            ? `rgba(34, 211, 238, ${0.4 - shockwaveRadius / (width * 0.4)})`
            : `rgba(244, 63, 94, ${0.4 - shockwaveRadius / (width * 0.4)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Core Sub Bass Glowing Reactor Ring
      const coreRadius = 24 + metrics.sub * 50 + metrics.bass * 25;
      ctx.beginPath();
      ctx.arc(width / 2, height * 0.42, coreRadius, 0, Math.PI * 2);
      ctx.fillStyle =
        theme === 'cyber'
          ? `rgba(34, 211, 238, ${0.08 + metrics.sub * 0.15})`
          : theme === 'aurora'
          ? `rgba(52, 211, 153, ${0.08 + metrics.sub * 0.15})`
          : `rgba(192, 132, 252, ${0.08 + metrics.sub * 0.15})`;
      ctx.fill();
      ctx.strokeStyle =
        theme === 'cyber'
          ? `rgba(34, 211, 238, ${0.4 + metrics.sub * 0.5})`
          : theme === 'aurora'
          ? `rgba(52, 211, 153, ${0.4 + metrics.sub * 0.5})`
          : `rgba(244, 63, 94, ${0.4 + metrics.sub * 0.5})`;
      ctx.lineWidth = 1.5 + metrics.sub * 2;
      ctx.stroke();

      // 5. Frequency Spectrum Bars (Logarithmically Grouped 64 Bars)
      const barCount = 64;
      const barWidth = width / barCount;
      const maxBarHeight = height * 0.55;

      for (let i = 0; i < barCount; i++) {
        // Logarithmic bin sampling
        const binIndex = Math.floor(Math.pow(i / barCount, 1.5) * (freqData.length - 1));
        const val = freqData[binIndex] || 0;
        const normalizedVal = val / 255;
        const barHeight = Math.max(3, normalizedVal * maxBarHeight);

        // Peak cap physics (gravitational drop)
        if (barHeight > peakCaps[i]) {
          peakCaps[i] = barHeight;
        } else {
          peakCaps[i] = Math.max(0, peakCaps[i] - 2.5);
        }

        const barX = i * barWidth;
        const barY = height - barHeight;

        // Linear gradient fill
        const grad = ctx.createLinearGradient(0, barY, 0, height);
        if (theme === 'cyber') {
          grad.addColorStop(0, '#22d3ee');
          grad.addColorStop(0.3, '#818cf8');
          grad.addColorStop(0.7, '#c084fc');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0.8)');
        } else if (theme === 'aurora') {
          grad.addColorStop(0, '#34d399');
          grad.addColorStop(0.4, '#38bdf8');
          grad.addColorStop(0.8, '#818cf8');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0.8)');
        } else if (theme === 'monochrome') {
          grad.addColorStop(0, '#f8fafc');
          grad.addColorStop(0.4, '#94a3b8');
          grad.addColorStop(0.8, '#475569');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0.8)');
        } else if (theme === 'neonrain') {
          grad.addColorStop(0, '#38bdf8');
          grad.addColorStop(0.4, '#06b6d4');
          grad.addColorStop(0.8, '#6366f1');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0.8)');
        } else {
          // subterranean
          grad.addColorStop(0, '#f43f5e');
          grad.addColorStop(0.4, '#a855f7');
          grad.addColorStop(0.8, '#3b82f6');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0.8)');
        }

        ctx.fillStyle = grad;
        ctx.fillRect(barX + 1, barY, Math.max(1, barWidth - 2), barHeight);

        // Draw Peak Cap
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(barX + 1, height - peakCaps[i] - 3, Math.max(1, barWidth - 2), 2);
      }

      // 6. Center Audio Oscilloscope Waveform Ribbon
      ctx.beginPath();
      ctx.strokeStyle =
        theme === 'cyber'
          ? 'rgba(34, 211, 238, 0.85)'
          : theme === 'aurora'
          ? 'rgba(52, 211, 153, 0.85)'
          : theme === 'monochrome'
          ? 'rgba(255, 255, 255, 0.85)'
          : 'rgba(244, 63, 94, 0.85)';
      ctx.lineWidth = 2.5 + metrics.sub * 2;
      ctx.shadowColor = theme === 'cyber' ? '#22d3ee' : '#f43f5e';
      ctx.shadowBlur = 8 + metrics.sub * 12;

      const sliceWidth = width / timeData.length;
      let waveX = 0;

      for (let i = 0; i < timeData.length; i++) {
        const v = timeData[i] / 128.0; // 0..2
        const waveY = (v * height) / 2.38;
        if (i === 0) ctx.moveTo(waveX, waveY);
        else ctx.lineTo(waveX, waveY);
        waveX += sliceWidth;
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow for next render items
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, isPlaying]);

  // 10-Second HD WebM Video Recorder (Canvas + Synchronized Studio Audio Track)
  const handleStartRecording = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!isPlaying) {
      onTogglePlay();
    }

    try {
      const stream = canvas.captureStream(60);

      // Attach audio track from AudioEngine's MediaStreamDestination
      const audioStream = audioEngine.getMediaStream();
      if (audioStream && audioStream.getAudioTracks().length > 0) {
        stream.addTrack(audioStream.getAudioTracks()[0]);
      }

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9,opus' });
      } catch (e) {
        try {
          recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8,opus' });
        } catch (e2) {
          recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        }
      }

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setIsRecording(false);
        onShowToast('10-Second HD WebM Video with audio rendered successfully!', 'success');
      };

      recorder.start();
      setIsRecording(true);
      setRecordCountdown(10);
      setDownloadUrl(null);

      let counter = 10;
      const interval = setInterval(() => {
        counter--;
        setRecordCountdown(counter);
        if (counter <= 0) {
          clearInterval(interval);
          recorder.stop();
        }
      }, 1000);
    } catch (err) {
      onShowToast('MediaRecorder not fully supported in this browser.', 'error');
    }
  };

  // Generate AI Visual Scene Prompt
  const handleGenerateScenePrompt = async () => {
    setPromptLoading(true);
    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'visual_prompt',
          trackTitle: currentTrack.title,
          bpm: currentTrack.bpm,
        }),
      });
      const data = await res.json();
      if (data.text) {
        setScenePrompt(data.text);
        onShowToast('Generated fresh 16:9 Visual Scene Prompt!', 'success');
      }
    } catch (e) {
      setScenePrompt(
        'Cybernetic Tokyo monolith in midnight drizzle, neon reflections, anamorphic lens flare, 16:9 widescreen depth, Unreal Engine 5 render style'
      );
    } finally {
      setPromptLoading(false);
    }
  };

  const handleCopyYouTubeKit = () => {
    const fullKit = `${ytTitle}\n\n${ytDesc}\n\nTAGS:\n${ytTags}`;
    navigator.clipboard.writeText(fullKit);
    onShowToast('YouTube Release Kit copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* 16:9 Audio-Reactive Canvas Container */}
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-4 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Sliders className="w-4 h-4 mr-2 text-cyan-400" /> 16:9 Audio-Reactive Frequency Visualizer
            </h2>
            <p className="text-[11px] text-gray-400">
              Direct Web Audio API analyzer link with real-time 512-point FFT spectrum, sub shockwaves, and oscilloscope curves.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400 font-mono">Theme:</span>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as VisualizerTheme)}
              className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-1.5 text-xs font-mono text-gray-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="cyber">Cyberpunk Dusk</option>
              <option value="aurora">Ghostform Aurora</option>
              <option value="monochrome">Deep Noir</option>
              <option value="neonrain">Tokyo Neon Rain</option>
              <option value="subterranean">Subterranean Monolith</option>
            </select>
          </div>
        </div>

        {/* Live Frequency Band Telemetry Bar */}
        <div className="grid grid-cols-5 gap-2 bg-black/60 p-2.5 rounded-xl border border-gray-800 text-center font-mono">
          <div className="space-y-1">
            <div className="flex items-center justify-center space-x-1 text-[10px] text-rose-400">
              <Activity className="w-3 h-3" />
              <span>SUB (38Hz)</span>
            </div>
            <div className="text-xs font-bold text-white">{telemetry.sub}%</div>
            <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${telemetry.sub}%` }}
                className="h-full bg-rose-500 transition-all duration-75"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] text-amber-400">BASS (160Hz)</div>
            <div className="text-xs font-bold text-white">{telemetry.bass}%</div>
            <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${telemetry.bass}%` }}
                className="h-full bg-amber-500 transition-all duration-75"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] text-cyan-400">MID (1kHz)</div>
            <div className="text-xs font-bold text-white">{telemetry.mid}%</div>
            <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${telemetry.mid}%` }}
                className="h-full bg-cyan-500 transition-all duration-75"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] text-purple-400">HIGH (5kHz)</div>
            <div className="text-xs font-bold text-white">{telemetry.high}%</div>
            <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${telemetry.high}%` }}
                className="h-full bg-purple-500 transition-all duration-75"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] text-emerald-400">AIR (12kHz)</div>
            <div className="text-xs font-bold text-white">{telemetry.air}%</div>
            <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${telemetry.air}%` }}
                className="h-full bg-emerald-500 transition-all duration-75"
              />
            </div>
          </div>
        </div>

        {/* AI Visual Scene Director Prompt Bar */}
        <div className="bg-gray-900/90 p-3.5 rounded-xl border border-cyan-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-400 flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> AI Visual Scene Director (Gemini 3 Flash × DeepSeek-R1)
            </span>
            <button
              onClick={handleGenerateScenePrompt}
              disabled={promptLoading}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-[10px] font-mono transition flex items-center space-x-1"
            >
              <Wand2 className="w-3 h-3" />
              <span>{promptLoading ? 'Generating...' : 'Generate Scene Prompt'}</span>
            </button>
          </div>
          <input
            type="text"
            value={scenePrompt}
            onChange={(e) => setScenePrompt(e.target.value)}
            className="w-full bg-black/60 border border-gray-800 rounded-lg px-3 py-2 text-xs font-mono text-gray-300 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* 16:9 Canvas */}
        <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-gray-800 shadow-2xl flex items-center justify-center group">
          <canvas ref={canvasRef} className="w-full h-full block cursor-pointer" onClick={onTogglePlay} />

          {/* Overlay Track Info watermark */}
          <div className="absolute bottom-4 left-4 pointer-events-none flex items-center space-x-3 bg-black/70 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 shadow-lg">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></div>
            <div>
              <div className="text-xs font-bold text-white tracking-wider truncate max-w-[200px] md:max-w-[300px]">
                {currentTrack.title}
              </div>
              <div className="text-[10px] text-gray-400 font-mono">
                NeuralDusk // {currentTrack.bpm} • {currentTrack.key}
              </div>
            </div>
          </div>

          {/* Live Analyzer Badge */}
          <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md text-cyan-400 border border-cyan-500/30 px-3 py-1 rounded-full text-[10px] font-mono flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>WEB AUDIO ANALYZER 512 FFT</span>
          </div>

          {/* Recording Badge */}
          {isRecording && (
            <div className="absolute top-4 right-4 bg-red-600/90 text-white px-3 py-1 rounded-full text-xs font-mono font-bold flex items-center space-x-2 shadow-lg animate-pulse">
              <span className="w-2 h-2 rounded-full bg-white"></span>
              <span>REC 00:{recordCountdown < 10 ? `0${recordCountdown}` : recordCountdown}</span>
            </div>
          )}
        </div>

        {/* Player Controls & Recorder Tools */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center space-x-3">
            <button
              onClick={onTogglePlay}
              className="w-12 h-12 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold flex items-center justify-center transition shadow-lg shadow-cyan-500/20 active:scale-95"
              title={isPlaying ? 'Pause playback' : 'Play procedural synthesis'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            <div>
              <div className="text-sm font-bold text-white truncate max-w-[240px]">
                {currentTrack.title}
              </div>
              <div className="text-xs font-mono text-gray-400">
                {currentTrack.bpm} • {currentTrack.key} • {currentTrack.genre}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleStartRecording}
              disabled={isRecording}
              className="px-4 md:px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 font-semibold text-xs text-white shadow-lg shadow-red-900/30 transition flex items-center space-x-2 disabled:opacity-50"
            >
              <Circle className="w-3 h-3 fill-current animate-pulse" />
              <span>{isRecording ? 'Capturing Video + Audio...' : 'Record 10s HD WebM'}</span>
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={`NeuralDusk_${currentTrack.title.replace(/\s+/g, '_')}_16x9.webm`}
                className="px-4 md:px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-xs text-white shadow-lg transition flex items-center space-x-2 animate-bounce"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download WebM</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* YouTube Description & SEO Tags Generator */}
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xs md:text-sm font-semibold tracking-wider text-gray-300 uppercase flex items-center">
            <Youtube className="w-4 h-4 mr-2 text-rose-500" /> YouTube Ready-to-Copy Description & SEO Tags
          </h3>
          <button
            onClick={handleCopyYouTubeKit}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-medium text-gray-200 transition flex items-center space-x-1.5"
          >
            <Copy className="w-3 h-3" />
            <span>Copy Full Kit</span>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">Optimized Video Title</label>
            <input
              type="text"
              value={ytTitle}
              onChange={(e) => setYtTitle(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-200 font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">
              Video Description, Track Lore & Streaming Links
            </label>
            <textarea
              rows={4}
              value={ytDesc}
              onChange={(e) => setYtDesc(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-xs text-gray-300 font-mono focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>
          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">SEO Tags (Comma Separated)</label>
            <input
              type="text"
              value={ytTags}
              onChange={(e) => setYtTags(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
