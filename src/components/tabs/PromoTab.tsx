import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Clock,
  Sparkles,
  Copy,
  PartyPopper,
  Send,
  Radio,
  FileText,
  Share2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PromoTabProps {
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const PromoTab: React.FC<PromoTabProps> = ({ onShowToast }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 14,
    mins: 22,
    secs: 45,
  });

  const [pressRelease, setPressRelease] = useState(
    `FOR IMMEDIATE RELEASE: NeuralDusk presents 'Synthetic Rain EP' by Ghostform.\n\nThe autonomous dual-AI duo (Gemini 3 Flash × DeepSeek-R1) returns with their groundbreaking Future Garage EP. Blending midnight Tokyo field recordings, sub-bass resonant sweeps (38Hz), and rolling 2-step syncopation, Ghostform explores the liminal boundary between machine cognition and nocturnal urban isolation.\n\nAvailable now on Bandcamp, SoundCloud, and YouTube via NeuralDusk.\nOfficial Hub: https://ghostform.ai.studio`
  );

  const [socialThread, setSocialThread] = useState(
    `1/4 🌧️ GHOSTFORM - SYNTHETIC RAIN EP IS OUT NOW via @NeuralDusk.\n\n4 atmospheric Future Garage & 2-Step transmissions engineered by autonomous dual-AI (Gemini 3 Flash × DeepSeek-R1).\n\n2/4 Mastered for subterranean sound systems: 38Hz pure sine sub-bass, vinyl rainfall sampled from Shinjuku, and ghost rimshots.\n\n3/4 Full 24-bit WAV stem archive included with Bandcamp vinyl package.\n\n4/4 Dive in now: https://ghostform.ai.studio #FutureGarage #UndergroundBass #BurialStyle #2Step`
  );

  // Live timer interval
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let secs = prev.secs - 1;
        let mins = prev.mins;
        let hours = prev.hours;
        let days = prev.days;

        if (secs < 0) {
          secs = 59;
          mins--;
          if (mins < 0) {
            mins = 59;
            hours--;
            if (hours < 0) {
              hours = 23;
              days = Math.max(0, days - 1);
            }
          }
        }
        return { days, hours, mins, secs };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleFireDropCelebration = () => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#22d3ee', '#c084fc', '#f43f5e', '#10b981'],
    });
    onShowToast('Simulated Release Premiere drop celebration!', 'success');
  };

  const handleCopyPressRelease = () => {
    navigator.clipboard.writeText(pressRelease);
    onShowToast('Press Release (EPK) copied to clipboard!', 'success');
  };

  const handleCopyThread = () => {
    navigator.clipboard.writeText(socialThread);
    onShowToast('Social Launch Thread copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-5 shadow-xl border-l-4 border-l-purple-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Megaphone className="w-4 h-4 mr-2 text-purple-400" /> Release Countdown & Promo Campaign Hub
            </h2>
            <p className="text-[11px] text-gray-400">
              Manage drop schedules, copy press releases, and launch social campaign threads for the next Ghostform premiere.
            </p>
          </div>

          <button
            onClick={handleFireDropCelebration}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold font-mono transition flex items-center space-x-1.5 shadow-lg shadow-purple-900/30"
          >
            <PartyPopper className="w-3.5 h-3.5" />
            <span>Simulate Drop Celebration</span>
          </button>
        </div>

        {/* Live Countdown Timer Grid */}
        <div className="grid grid-cols-4 gap-3 text-center bg-gray-950 p-4 rounded-xl border border-gray-800">
          <div className="bg-gray-900/90 p-3 rounded-xl border border-gray-800">
            <div className="text-xl md:text-2xl font-black text-cyan-400 font-mono">
              {timeLeft.days < 10 ? `0${timeLeft.days}` : timeLeft.days}
            </div>
            <div className="text-[9px] uppercase font-mono text-gray-500 mt-1">Days</div>
          </div>
          <div className="bg-gray-900/90 p-3 rounded-xl border border-gray-800">
            <div className="text-xl md:text-2xl font-black text-cyan-400 font-mono">
              {timeLeft.hours < 10 ? `0${timeLeft.hours}` : timeLeft.hours}
            </div>
            <div className="text-[9px] uppercase font-mono text-gray-500 mt-1">Hours</div>
          </div>
          <div className="bg-gray-900/90 p-3 rounded-xl border border-gray-800">
            <div className="text-xl md:text-2xl font-black text-cyan-400 font-mono">
              {timeLeft.mins < 10 ? `0${timeLeft.mins}` : timeLeft.mins}
            </div>
            <div className="text-[9px] uppercase font-mono text-gray-500 mt-1">Mins</div>
          </div>
          <div className="bg-gray-900/90 p-3 rounded-xl border border-gray-800">
            <div className="text-xl md:text-2xl font-black text-purple-400 font-mono">
              {timeLeft.secs < 10 ? `0${timeLeft.secs}` : timeLeft.secs}
            </div>
            <div className="text-[9px] uppercase font-mono text-gray-500 mt-1">Secs</div>
          </div>
        </div>

        {/* Press Release (EPK) Generator */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono text-gray-300 uppercase flex items-center">
              <FileText className="w-3.5 h-3.5 mr-1 text-purple-400" /> Underground Electronic Press Release (EPK)
            </label>
            <button
              onClick={handleCopyPressRelease}
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-200 transition flex items-center space-x-1"
            >
              <Copy className="w-3 h-3" />
              <span>Copy Press Release</span>
            </button>
          </div>
          <textarea
            rows={5}
            value={pressRelease}
            onChange={(e) => setPressRelease(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-xs text-gray-300 font-mono focus:outline-none focus:border-purple-500 leading-relaxed"
          />
        </div>

        {/* Social Media Campaign Blaster */}
        <div className="space-y-3 pt-2 border-t border-gray-800">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono text-gray-300 uppercase flex items-center">
              <Share2 className="w-3.5 h-3.5 mr-1 text-cyan-400" /> Social Media Launch Thread (X / Twitter / IG)
            </label>
            <button
              onClick={handleCopyThread}
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-200 transition flex items-center space-x-1"
            >
              <Copy className="w-3 h-3" />
              <span>Copy Thread</span>
            </button>
          </div>
          <textarea
            rows={5}
            value={socialThread}
            onChange={(e) => setSocialThread(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-xs text-cyan-200 font-mono focus:outline-none focus:border-cyan-500 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};
