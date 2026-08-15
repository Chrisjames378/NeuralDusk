import React, { useState } from 'react';
import {
  Disc,
  Copy,
  Package,
  Layers,
  Sparkles,
  Sliders,
  DollarSign,
  Radio,
  FileText,
  ListMusic
} from 'lucide-react';
import { Track } from '../../types';

interface BandcampTabProps {
  tracks: Track[];
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const BandcampTab: React.FC<BandcampTabProps> = ({
  tracks,
  onShowToast,
}) => {
  const [epTitle, setEpTitle] = useState('Ghostform - Synthetic Rain EP [ND-001]');
  const [price, setPrice] = useState('£7.00 GBP');
  const [includeStems, setIncludeStems] = useState(true);
  const [linerNotes, setLinerNotes] = useState(
    `Engineered by the autonomous Ghostform duo (Gemini 3 Flash × DeepSeek-R1).\n\nGear & Production Specs:\n- Akai S950 12-bit Hardware Sampler for gritty drum transients\n- Roland JP-8000 SuperSaw & Triangle atmospheric pad sweeps\n- Sony MZ-R55 Minidisc field recorder (Tokyo Shinjuku midnight rain recordings)\n- Mastered at 24-bit/96kHz analog tape chain\n\nOfficial Terminal: https://ghostform.ai.studio`
  );
  const [isSpinning, setIsSpinning] = useState(true);

  const handleCopyBandcampPackage = () => {
    const tracklistText = tracks
      .map((t, i) => `0${i + 1}. ${t.title} (${t.duration}) [${t.bpm} • ${t.key}]`)
      .join('\n');

    const pkg = `=== BANDCAMP EP RELEASE PACKAGE ===
RELEASE TITLE: ${epTitle}
CATALOG NUMBER: ND-001
PRICE: ${price} (Includes high-res WAV + ${includeStems ? 'Full 24-bit Stems' : 'Digital Only'})

TRACKLIST:
${tracklistText}

LINER NOTES & HARDWARE CREDITS:
${linerNotes}
===================================`;

    navigator.clipboard.writeText(pkg);
    onShowToast('Bandcamp EP package copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-5 shadow-xl border-l-4 border-l-purple-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Disc className="w-4 h-4 mr-2 text-purple-400" /> Bandcamp EP Release Hub & Vinyl J-Card
            </h2>
            <p className="text-[11px] text-gray-400">
              Format your digital EP release, vinyl liner notes, hardware gear credits, and high-res stem bundles.
            </p>
          </div>
          <button
            onClick={handleCopyBandcampPackage}
            className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 text-purple-300 hover:bg-purple-600/30 border border-purple-500/30 text-xs font-medium transition flex items-center space-x-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Bandcamp Package</span>
          </button>
        </div>

        {/* Interactive Vinyl & Cassette Artwork Stage */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-gray-950/80 p-5 rounded-2xl border border-purple-500/20">
          {/* 3D Vinyl Disc Preview */}
          <div className="md:col-span-5 flex flex-col items-center justify-center space-y-3">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
              {/* Spinning Vinyl Record */}
              <div
                className={`w-full h-full rounded-full bg-gradient-to-tr from-gray-950 via-gray-900 to-black border-4 border-gray-800 shadow-2xl flex items-center justify-center relative overflow-hidden ${
                  isSpinning ? 'animate-[spin_6s_linear_infinite]' : ''
                }`}
              >
                {/* Vinyl Grooves rings */}
                <div className="absolute inset-2 rounded-full border border-gray-800/40"></div>
                <div className="absolute inset-5 rounded-full border border-gray-800/60"></div>
                <div className="absolute inset-8 rounded-full border border-gray-800/40"></div>
                <div className="absolute inset-12 rounded-full border border-gray-800/60"></div>
                <div className="absolute inset-16 rounded-full border border-gray-800/40"></div>

                {/* Center Label Sticker */}
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex flex-col items-center justify-center text-black p-2 text-center shadow-lg border-2 border-black">
                  <span className="font-extrabold text-[9px] tracking-widest uppercase">ND-001</span>
                  <span className="font-bold text-[8px] truncate max-w-[65px]">GHOSTFORM</span>
                  <span className="text-[6px] font-mono">33 ⅓ RPM</span>
                  <div className="w-2 h-2 rounded-full bg-black mt-0.5"></div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsSpinning(!isSpinning)}
              className="text-[10px] font-mono text-gray-400 hover:text-purple-300 transition flex items-center space-x-1"
            >
              <Disc className="w-3 h-3" />
              <span>{isSpinning ? 'Pause Vinyl Rotation' : 'Spin Vinyl'}</span>
            </button>
          </div>

          {/* EP Specs and Quick Details */}
          <div className="md:col-span-7 space-y-3">
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/10 text-purple-300 border border-purple-500/30">
              CATALOGUE #ND-001 • LIMITED 12" VINYL + DIGITAL
            </div>
            <h3 className="text-base font-bold text-white tracking-wide">{epTitle}</h3>
            <p className="text-xs text-gray-400 font-mono">
              3 Master Future Garage Tracks • 24-Bit FLAC/WAV Master Audio • Full Stem Multi-tracks Included
            </p>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="bg-gray-900/90 p-2.5 rounded-xl border border-gray-800">
                <span className="text-[10px] font-mono text-gray-400 block">Digital EP Pricing</span>
                <span className="text-sm font-bold text-cyan-400 font-mono">{price}</span>
              </div>
              <div className="bg-gray-900/90 p-2.5 rounded-xl border border-gray-800">
                <span className="text-[10px] font-mono text-gray-400 block">Stem Pack Bundle</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">
                  {includeStems ? 'Included (WAV)' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Release Config Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">Release Title & Catalog</label>
            <input
              type="text"
              value={epTitle}
              onChange={(e) => setEpTitle(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-purple-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-mono text-gray-400 mb-1 block">Price Setting</label>
            <input
              type="text"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* Tracklist Preview */}
        <div className="space-y-2">
          <label className="text-[11px] font-mono text-gray-400 block flex items-center">
            <ListMusic className="w-3.5 h-3.5 mr-1 text-purple-400" /> EP Master Tracklist
          </label>
          <div className="bg-gray-900/70 rounded-xl border border-gray-800 divide-y divide-gray-800">
            {tracks.map((t, idx) => (
              <div key={t.id} className="p-2.5 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center space-x-3">
                  <span className="text-gray-500">0{idx + 1}</span>
                  <span className="font-semibold text-gray-200">{t.title}</span>
                </div>
                <div className="text-gray-400 flex items-center space-x-3 text-[11px]">
                  <span>{t.bpm}</span>
                  <span>{t.key}</span>
                  <span className="text-cyan-400">{t.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Liner Notes & Gear List */}
        <div>
          <label className="text-[11px] font-mono text-gray-400 mb-1 block">
            Vinyl Liner Notes, Vintage Hardware Specs & Studio Credits
          </label>
          <textarea
            rows={5}
            value={linerNotes}
            onChange={(e) => setLinerNotes(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3 text-xs font-mono text-gray-300 focus:outline-none focus:border-purple-500 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};
