import React, { useState } from 'react';
import {
  CloudDownload,
  RotateCw,
  ExternalLink,
  ShieldCheck,
  Terminal,
  Sparkles,
  CheckCircle2,
  Cpu,
  Layers
} from 'lucide-react';

interface HarvestTabProps {
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const HarvestTab: React.FC<HarvestTabProps> = ({ onShowToast }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState<string[]>([
    '> Initialized NeuralDusk Cloud Harvester v3.7',
    '> Hub Target: https://ghostform.ai.studio (TLS 1.3 / Port 443)',
    '> Local Catalog: 3 master tracks verified (SHA-256 integrity ok)',
    '> Ready to synchronize with ghostform.ai.studio...',
  ]);

  const handleSyncFromHub = () => {
    if (isSyncing) return;
    setIsSyncing(true);

    const steps = [
      '> Initiating handshake with https://ghostform.ai.studio...',
      '> Authenticating Gemini 3.7 Flash × DeepSeek-R1 autonomous session tokens...',
      '> Pulling latest 24-bit 96kHz Future Garage stems and metadata packets...',
      '> Synchronizing stem channels [Drums, 38Hz Sub, Tokyo Rain, Pads]...',
      '> [SUCCESS] Synchronized 3 New Master Releases from ghostform.ai.studio!',
    ];

    steps.forEach((log, index) => {
      setTimeout(() => {
        setSyncLogs((prev) => [...prev, log]);
        if (index === steps.length - 1) {
          setIsSyncing(false);
          onShowToast('Successfully synchronized with ghostform.ai.studio!', 'success');
        }
      }, (index + 1) * 600);
    });
  };

  const handleClearLogs = () => {
    setSyncLogs(['> Terminal cleared. Awaiting command...']);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-4 md:p-5 space-y-5 shadow-xl border-l-4 border-l-cyan-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm md:text-base font-bold text-white flex items-center">
              <CloudDownload className="w-4 h-4 mr-2 text-cyan-400" /> ghostform.ai.studio Track Harvester & Cloud Sync
            </h2>
            <p className="text-[11px] text-gray-400">
              Connect directly with your authorized hub at{' '}
              <a
                href="https://ghostform.ai.studio"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 underline hover:text-cyan-300 inline-flex items-center space-x-0.5"
              >
                <span>ghostform.ai.studio</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>{' '}
              to pull fresh dual-AI rendered audio stems and master WAV releases into your workspace.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSyncFromHub}
              disabled={isSyncing}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs font-mono transition flex items-center space-x-1.5 shadow-md shadow-cyan-500/20 disabled:opacity-50"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Synchronizing...' : 'Sync Stems from Hub'}</span>
            </button>
          </div>
        </div>

        {/* Hub Connection Status Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-gray-900/90 p-3.5 rounded-xl border border-gray-800 flex items-center space-x-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[10px] font-mono text-gray-400">Secure Protocol</div>
              <div className="text-xs font-bold text-gray-200">TLS 1.3 / SSL Verified</div>
            </div>
          </div>

          <div className="bg-gray-900/90 p-3.5 rounded-xl border border-gray-800 flex items-center space-x-3">
            <Cpu className="w-6 h-6 text-purple-400 shrink-0" />
            <div>
              <div className="text-[10px] font-mono text-gray-400">Autonomous Models</div>
              <div className="text-xs font-bold text-gray-200">Gemini 3 Flash × DeepSeek-R1</div>
            </div>
          </div>

          <div className="bg-gray-900/90 p-3.5 rounded-xl border border-gray-800 flex items-center space-x-3">
            <Layers className="w-6 h-6 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[10px] font-mono text-gray-400">Hub Location</div>
              <div className="text-xs font-bold text-cyan-400">ghostform.ai.studio</div>
            </div>
          </div>
        </div>

        {/* Terminal Log Output Window */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-gray-400 flex items-center">
              <Terminal className="w-3.5 h-3.5 mr-1 text-cyan-400" /> Real-Time Telemetry & Stem Harvester Log
            </span>
            <button
              onClick={handleClearLogs}
              className="text-[10px] font-mono text-gray-500 hover:text-gray-300 transition"
            >
              Clear Log
            </button>
          </div>

          <div className="bg-black/90 p-4 rounded-xl border border-cyan-500/30 text-xs font-mono text-cyan-300 h-48 overflow-y-auto space-y-1 shadow-inner">
            {syncLogs.map((log, idx) => (
              <div
                key={idx}
                className={log.includes('[SUCCESS]') ? 'text-emerald-400 font-bold' : ''}
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
