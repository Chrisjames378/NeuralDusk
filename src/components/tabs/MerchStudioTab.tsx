import React, { useState } from 'react';
import {
  Shirt,
  Sparkles,
  Layers,
  Palette,
  Eye,
  Download,
  Copy,
  Tag,
  Check
} from 'lucide-react';
import { MerchItem } from '../../types';

interface MerchStudioTabProps {
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const MerchStudioTab: React.FC<MerchStudioTabProps> = ({ onShowToast }) => {
  const [selectedCategory, setSelectedCategory] = useState<'vinyl' | 'cassette' | 'tshirt' | 'hoodie'>('vinyl');
  const [accentColor, setAccentColor] = useState('#22d3ee'); // cyan
  const [fontStyle, setFontStyle] = useState<'cyber' | 'mono' | 'minimal'>('cyber');
  const [customText, setCustomText] = useState('GHOSTFORM // NEURALDUSK');
  const [glitchLayer, setGlitchLayer] = useState(true);

  const handleExportTechPack = () => {
    const techPack = `=== NEURALDUSK MERCH TECH SPEC SHEET ===
ITEM: ${selectedCategory.toUpperCase()} [ND-MERCH-001]
CUSTOM TEXT: ${customText}
ACCENT COLOR HEX: ${accentColor}
TYPOGRAPHY: ${fontStyle.toUpperCase()}
GLITCH / HALFTONE TEXTURE: ${glitchLayer ? 'ENABLED (120 DPI)' : 'DISABLED'}
PRINT SPEC: Screen printed with UV-reactive reflective ink on heavyweight Japanese cotton / 180g virgin vinyl.
OFFICIAL HUB: https://ghostform.ai.studio
========================================`;

    navigator.clipboard.writeText(techPack);
    onShowToast('Merch Spec Sheet copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-5 shadow-xl border-l-4 border-l-amber-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <Shirt className="w-4 h-4 mr-2 text-amber-400" /> Merch Studio & Physical Artifacts
            </h2>
            <p className="text-[11px] text-gray-400">
              Customizer for limited holographic vinyl, transparent cassette tapes, and Tokyo rain apparel.
            </p>
          </div>

          <button
            onClick={handleExportTechPack}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600/20 text-amber-300 hover:bg-amber-600/30 border border-amber-500/30 text-xs font-medium transition flex items-center space-x-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Tech Spec Sheet</span>
          </button>
        </div>

        {/* Item Category Switcher */}
        <div className="flex space-x-2 border-b border-gray-800 pb-3 overflow-x-auto">
          {[
            { id: 'vinyl', label: '12" Gatefold Vinyl' },
            { id: 'cassette', label: 'C-60 Smoky Cassette' },
            { id: 'tshirt', label: 'Acid-Wash Cyber T-Shirt' },
            { id: 'hoodie', label: 'Tokyo Rain Nocturnal Hoodie' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold font-mono transition whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                  : 'bg-gray-900/60 text-gray-400 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Live Mockup Visualizer Canvas Stage */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-gray-950 p-6 rounded-2xl border border-gray-800">
          {/* Mockup Display Box */}
          <div className="md:col-span-6 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 relative overflow-hidden min-h-[260px]">
            {/* Ambient Back Glow */}
            <div
              style={{ backgroundColor: accentColor }}
              className="absolute w-40 h-40 rounded-full blur-[70px] opacity-20 pointer-events-none"
            />

            {/* Render Category Graphic */}
            {selectedCategory === 'vinyl' && (
              <div className="relative flex items-center justify-center">
                {/* Gatefold Sleeve */}
                <div className="w-48 h-48 bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-2xl flex flex-col justify-between relative overflow-hidden">
                  <div className="flex justify-between items-start text-[8px] font-mono text-gray-400">
                    <span>ND-001</span>
                    <span style={{ color: accentColor }}>LIMITED 500 COPIES</span>
                  </div>

                  <div className="text-center space-y-1">
                    <div
                      style={{ color: accentColor }}
                      className={`font-black text-sm tracking-wider ${
                        fontStyle === 'cyber' ? 'font-mono' : 'font-sans'
                      }`}
                    >
                      {customText}
                    </div>
                    <div className="text-[7px] text-gray-500 font-mono">
                      GEMINI 3 FLASH × DEEPSEEK-R1
                    </div>
                  </div>

                  <div className="flex justify-between items-end text-[7px] font-mono text-gray-500">
                    <span>180G VINYL</span>
                    <span>33 ⅓ RPM</span>
                  </div>

                  {glitchLayer && (
                    <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:100%_4px]" />
                  )}
                </div>

                {/* Vinyl Slipping Out */}
                <div className="w-44 h-44 rounded-full bg-black border-2 border-gray-800 absolute -right-12 shadow-2xl -z-10 flex items-center justify-center">
                  <div
                    style={{ backgroundColor: accentColor }}
                    className="w-16 h-16 rounded-full flex items-center justify-center text-[7px] font-black text-black text-center"
                  >
                    GHOSTFORM
                  </div>
                </div>
              </div>
            )}

            {selectedCategory === 'cassette' && (
              <div className="w-56 h-36 bg-gray-900/90 border-2 border-gray-700 rounded-xl p-3 shadow-2xl flex flex-col justify-between relative overflow-hidden backdrop-blur-md">
                <div className="flex justify-between text-[8px] font-mono text-gray-400">
                  <span style={{ color: accentColor }}>C-60 HIGH BIAS</span>
                  <span>ND-TAPE-01</span>
                </div>

                <div className="flex items-center justify-center space-x-6 py-2">
                  <div className="w-10 h-10 rounded-full border-2 border-gray-700 bg-black flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-gray-800" />
                  </div>
                  <div className="w-16 h-6 bg-black/80 rounded border border-gray-800 flex items-center justify-center">
                    <span className="text-[7px] font-mono text-gray-500">TAPE RUN</span>
                  </div>
                  <div className="w-10 h-10 rounded-full border-2 border-gray-700 bg-black flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-gray-800" />
                  </div>
                </div>

                <div className="text-center font-mono text-[9px] font-bold" style={{ color: accentColor }}>
                  {customText}
                </div>
              </div>
            )}

            {(selectedCategory === 'tshirt' || selectedCategory === 'hoodie') && (
              <div className="relative flex flex-col items-center justify-center">
                <div className="w-52 h-56 bg-gray-900 border border-gray-800 rounded-3xl p-4 shadow-2xl flex flex-col items-center justify-center space-y-3 relative overflow-hidden">
                  <div className="w-16 h-3 bg-gray-950 rounded-b-xl border-b border-gray-800" />

                  {/* Chest Print Area */}
                  <div className="p-3 bg-black/60 rounded-xl border border-gray-800 text-center w-full space-y-1">
                    <div
                      style={{ color: accentColor }}
                      className="text-xs font-black tracking-widest uppercase font-mono truncate"
                    >
                      {customText}
                    </div>
                    <div className="text-[8px] text-gray-400 font-mono">
                      AUTONOMOUS ELECTRONIC TRANSMISSION
                    </div>
                  </div>

                  <span className="text-[8px] font-mono text-gray-600">
                    {selectedCategory === 'tshirt' ? '300 GSM HEAVYWEIGHT TEE' : '450 GSM FRENCH TERRY HOODIE'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Customization Controls */}
          <div className="md:col-span-6 space-y-4">
            <div>
              <label className="text-[11px] font-mono text-gray-400 mb-1 block">Custom Print Typography</label>
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-gray-400 block">Accent Color Palette</label>
              <div className="flex space-x-2">
                {[
                  { name: 'Cyan Neon', hex: '#22d3ee' },
                  { name: 'Purple Dusk', hex: '#c084fc' },
                  { name: 'Rose Cyber', hex: '#f43f5e' },
                  { name: 'Acid Emerald', hex: '#10b981' },
                  { name: 'Amber Glow', hex: '#f59e0b' },
                ].map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => setAccentColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-8 h-8 rounded-lg transition-transform ${
                      accentColor === c.hex ? 'scale-110 ring-2 ring-white shadow-lg' : 'opacity-70 hover:opacity-100'
                    }`}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-800">
              <span className="text-xs font-mono text-gray-300">Halftone / Glitch Screen Overlay</span>
              <button
                onClick={() => setGlitchLayer(!glitchLayer)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${
                  glitchLayer ? 'bg-amber-500 text-black' : 'bg-gray-800 text-gray-400'
                }`}
              >
                {glitchLayer ? 'ENABLED' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
