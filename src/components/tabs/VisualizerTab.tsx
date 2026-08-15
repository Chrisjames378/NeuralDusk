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
  Wand2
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

  // Canvas visualizer animation loop
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const freqData = new Uint8Array(128);
    const timeData = new Uint8Array(128);

    // Particle system for rain / stars
    const particles: { x: number; y: number; speed: number; size: number; alpha: number }[] = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * (canvas.width || 800),
        y: Math.random() * (canvas.height || 450),
        speed: Math.random() * 3 + 1,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.7 + 0.3,
      });
    }

    let angle = 0;

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      angle += 0.02;

      const analyser = audioEngine.getAnalyser();
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);
      } else {
        // Procedural oscillation
        for (let i = 0; i < freqData.length; i++) {
          freqData[i] = Math.sin(Date.now() * 0.004 + i * 0.15) * 45 + (isPlaying ? 90 : 35);
          timeData[i] = Math.cos(Date.now() * 0.003 + i * 0.1) * 30 + 128;
        }
      }

      // Background clear with slight decay for motion trails
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Grid or Radial background
      if (theme === 'subterranean') {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
        ctx.lineWidth = 1;
        const horizon = canvas.height * 0.65;
        for (let x = 0; x <= canvas.width; x += 40) {
          ctx.beginPath();
          ctx.moveTo(canvas.width / 2, horizon);
          ctx.lineTo(x * 2 - canvas.width / 2, canvas.height);
          ctx.stroke();
        }
        for (let y = horizon; y <= canvas.height; y += 15) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
      }

      // 2. Draw Falling particles (Rain / Dust)
      particles.forEach((p) => {
        p.y += p.speed * (isPlaying ? 1.5 : 0.8);
        if (p.y > canvas.height) {
          p.y = 0;
          p.x = Math.random() * canvas.width;
        }
        ctx.fillStyle =
          theme === 'cyber'
            ? `rgba(34, 211, 238, ${p.alpha * 0.5})`
            : theme === 'aurora'
            ? `rgba(52, 211, 153, ${p.alpha * 0.5})`
            : `rgba(244, 114, 182, ${p.alpha * 0.5})`;
        ctx.fillRect(p.x, p.y, p.size, p.size * 2.5);
      });

      // 3. Frequency Spectrum Bars
      const barCount = 64;
      const barWidth = canvas.width / barCount;
      let x = 0;

      for (let i = 0; i < barCount; i++) {
        const val = freqData[i] || 0;
        const barHeight = (val / 255) * (canvas.height * 0.65);

        let grad = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);

        if (theme === 'cyber') {
          grad.addColorStop(0, '#22d3ee'); // neon cyan
          grad.addColorStop(0.4, '#6366f1'); // indigo
          grad.addColorStop(1, '#c084fc'); // purple
        } else if (theme === 'aurora') {
          grad.addColorStop(0, '#34d399'); // emerald
          grad.addColorStop(0.5, '#38bdf8'); // sky blue
          grad.addColorStop(1, '#818cf8'); // soft indigo
        } else if (theme === 'monochrome') {
          grad.addColorStop(0, '#f8fafc');
          grad.addColorStop(0.5, '#94a3b8');
          grad.addColorStop(1, '#1e293b');
        } else if (theme === 'neonrain') {
          grad.addColorStop(0, '#38bdf8');
          grad.addColorStop(0.5, '#06b6d4');
          grad.addColorStop(1, '#1e1b4b');
        } else {
          // subterranean
          grad.addColorStop(0, '#f43f5e'); // rose
          grad.addColorStop(0.5, '#8b5cf6'); // violet
          grad.addColorStop(1, '#0f172a');
        }

        ctx.fillStyle = grad;
        ctx.fillRect(x, canvas.height - barHeight, Math.max(1, barWidth - 2), barHeight);

        // Cap reflection
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(x, canvas.height - barHeight - 2, Math.max(1, barWidth - 2), 2);

        x += barWidth;
      }

      // 4. Center Audio Waveform Ribbon
      ctx.beginPath();
      ctx.strokeStyle =
        theme === 'cyber'
          ? 'rgba(34, 211, 238, 0.7)'
          : theme === 'aurora'
          ? 'rgba(52, 211, 153, 0.7)'
          : theme === 'monochrome'
          ? 'rgba(255, 255, 255, 0.7)'
          : 'rgba(244, 63, 94, 0.7)';
      ctx.lineWidth = 2.5;

      const sliceWidth = canvas.width / timeData.length;
      let waveX = 0;

      for (let i = 0; i < timeData.length; i++) {
        const v = timeData[i] / 128.0;
        const waveY = (v * canvas.height) / 2.3;
        if (i === 0) ctx.moveTo(waveX, waveY);
        else ctx.lineTo(waveX, waveY);
        waveX += sliceWidth;
      }
      ctx.stroke();

      // 5. Circular Sub Bass Flare in Center
      const subAvg = (freqData[0] + freqData[1] + freqData[2]) / 3;
      const radius = 25 + (subAvg / 255) * 45;

      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height * 0.4, radius, 0, Math.PI * 2);
      ctx.fillStyle =
        theme === 'cyber'
          ? 'rgba(34, 211, 238, 0.08)'
          : theme === 'aurora'
          ? 'rgba(52, 211, 153, 0.08)'
          : 'rgba(192, 132, 252, 0.08)';
      ctx.fill();
      ctx.strokeStyle =
        theme === 'cyber'
          ? 'rgba(34, 211, 238, 0.3)'
          : theme === 'aurora'
          ? 'rgba(52, 211, 153, 0.3)'
          : 'rgba(192, 132, 252, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, isPlaying]);

  // 10-Second HD WebM Video Recorder
  const handleStartRecording = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!isPlaying) {
      onTogglePlay();
    }

    try {
      const stream = canvas.captureStream(30);
      let recorder: MediaRecorder;

      try {
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
      } catch (e) {
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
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
        onShowToast('10-Second HD WebM Video generated successfully!', 'success');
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
              <Sliders className="w-4 h-4 mr-2 text-cyan-400" /> 16:9 Audio-Reactive Canvas Visualizer
            </h2>
            <p className="text-[11px] text-gray-400">
              Real-time frequency spectrum analysis with multi-layer cyberpunk atmospheric rendering.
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
              <span>{isRecording ? 'Capturing Video...' : 'Record 10s HD WebM'}</span>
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
