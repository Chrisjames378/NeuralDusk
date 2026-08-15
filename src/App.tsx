import React, { useState, useEffect } from 'react';
import {
  Video,
  Radio,
  Disc,
  Wand2,
  Drum,
  Shirt,
  Sliders,
  CloudDownload,
  Megaphone
} from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { TabId, Track } from './types';
import { audioEngine } from './audio/audioEngine';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';
import { GoogleDocsExportModal } from './components/GoogleDocsExportModal';

// Tabs
import { VisualizerTab } from './components/tabs/VisualizerTab';
import { SoundCloudTab } from './components/tabs/SoundCloudTab';
import { BandcampTab } from './components/tabs/BandcampTab';
import { StemLabTab } from './components/tabs/StemLabTab';
import { SequencerTab } from './components/tabs/SequencerTab';
import { MerchStudioTab } from './components/tabs/MerchStudioTab';
import { MasteringSuiteTab } from './components/tabs/MasteringSuiteTab';
import { HarvestTab } from './components/tabs/HarvestTab';
import { PromoTab } from './components/tabs/PromoTab';

const INITIAL_TRACKS: Track[] = [
  {
    id: 1,
    title: 'Ghostform - Phantasm',
    artist: 'Ghostform',
    duration: '4:12',
    bpm: '130 BPM',
    key: 'C Minor',
    genre: 'Future Garage',
    isSynthetic: true,
    frequencies: [130.81, 196.0, 261.63, 311.13],
    description: 'Subterranean 38Hz sub-bass, 2-step ghost rimshots, and midnight Tokyo rain textures.',
  },
  {
    id: 2,
    title: 'Ghostform - Reverie in Concrete',
    artist: 'Ghostform',
    duration: '5:45',
    bpm: '132 BPM',
    key: 'F# Minor',
    genre: '2-Step Ambient',
    isSynthetic: true,
    frequencies: [110.0, 164.81, 220.0, 277.18],
    description: 'Ethereal vocal chops, tape-saturated pads, and syncopated burial shuffle.',
  },
  {
    id: 3,
    title: 'Ghostform - Dusk Transmission',
    artist: 'Ghostform',
    duration: '4:50',
    bpm: '128 BPM',
    key: 'A Minor',
    genre: 'Sub Dubstep / Garage',
    isSynthetic: true,
    frequencies: [123.47, 185.0, 246.94, 293.66],
    description: 'Deep resonant filters, 12-bit sampler crackle, and atmospheric rainfall.',
  },
];

export default function App() {
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('visualizer');
  const [masterVolume, setMasterVolume] = useState(0.85);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);

  // Toast state
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: 'success' | 'info' | 'error';
  }>({
    visible: false,
    message: '',
    type: 'success',
  });

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ visible: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  };

  const currentTrack = tracks[currentTrackIndex] || tracks[0];

  const handleSelectTrack = (index: number) => {
    setCurrentTrackIndex(index);
    const selected = tracks[index];
    if (isPlaying) {
      audioEngine.playTrack(selected.id, selected.isSynthetic, selected.audioUrl);
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      audioEngine.stopTrack();
      setIsPlaying(false);
    } else {
      audioEngine.playTrack(currentTrack.id, currentTrack.isSynthetic, currentTrack.audioUrl);
      setIsPlaying(true);
      showToast(`Playing ${currentTrack.title}`, 'info');
    }
  };

  const handleVolumeChange = (vol: number) => {
    setMasterVolume(vol);
    audioEngine.setMasterVolume(vol);
  };

  const handleUploadCustomAudio = (file: File) => {
    const fileUrl = URL.createObjectURL(file);
    const newTrack: Track = {
      id: tracks.length + 1,
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Custom Upload',
      duration: 'Custom',
      bpm: '130 BPM',
      key: 'Custom',
      genre: 'User Audio',
      isSynthetic: false,
      audioUrl: fileUrl,
      frequencies: [130, 200, 260],
    };

    setTracks((prev) => [...prev, newTrack]);
    setCurrentTrackIndex(tracks.length);
    audioEngine.playTrack(newTrack.id, false, fileUrl);
    setIsPlaying(true);
    showToast(`Loaded audio: ${file.name}`, 'success');
  };

  // Tab definitions
  const tabList: { id: TabId; label: string; icon: React.ReactNode; colorClass: string }[] = [
    {
      id: 'visualizer',
      label: 'YouTube 16:9 Visualizer',
      icon: <Video className="w-4 h-4" />,
      colorClass: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
    },
    {
      id: 'soundcloud',
      label: 'SoundCloud Dispatcher',
      icon: <Radio className="w-4 h-4" />,
      colorClass: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
    },
    {
      id: 'bandcamp',
      label: 'Bandcamp EP',
      icon: <Disc className="w-4 h-4" />,
      colorClass: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
    },
    {
      id: 'stems',
      label: 'AI Stem Lab',
      icon: <Wand2 className="w-4 h-4" />,
      colorClass: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
    },
    {
      id: 'sequencer',
      label: '909 Beat Sequencer',
      icon: <Drum className="w-4 h-4" />,
      colorClass: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
    },
    {
      id: 'merch',
      label: 'Merch Studio',
      icon: <Shirt className="w-4 h-4" />,
      colorClass: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    },
    {
      id: 'mastering',
      label: 'Mastering Suite',
      icon: <Sliders className="w-4 h-4" />,
      colorClass: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    },
    {
      id: 'harvest',
      label: 'Ghostform Cloud Sync',
      icon: <CloudDownload className="w-4 h-4" />,
      colorClass: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10',
    },
    {
      id: 'promo',
      label: 'Promo & Countdown',
      icon: <Megaphone className="w-4 h-4" />,
      colorClass: 'text-purple-300 border-purple-500/30 bg-purple-500/10',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#030712] text-gray-100 selection:bg-cyan-500 selection:text-black">
      {/* Header */}
      <Header
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        masterVolume={masterVolume}
        onVolumeChange={handleVolumeChange}
        onOpenDocsModal={() => setIsDocsModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <div className="lg:col-span-4">
          <Sidebar
            tracks={tracks}
            currentTrackIndex={currentTrackIndex}
            isPlaying={isPlaying}
            onSelectTrack={handleSelectTrack}
            onUploadCustomAudio={handleUploadCustomAudio}
            onShowToast={showToast}
            onOpenDocsModal={() => setIsDocsModalOpen(true)}
          />
        </div>

        {/* Right Main Content Area */}
        <div className="lg:col-span-8 space-y-6">
          {/* Navigation Tabs Bar */}
          <div className="flex space-x-2 border-b border-gray-800 pb-2.5 overflow-x-auto no-scrollbar">
            {tabList.map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition flex items-center space-x-2 whitespace-nowrap ${
                    isActive
                      ? `${t.colorClass} border shadow-sm`
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab View */}
          <div>
            {activeTab === 'visualizer' && (
              <VisualizerTab
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onShowToast={showToast}
              />
            )}
            {activeTab === 'soundcloud' && (
              <SoundCloudTab currentTrack={currentTrack} onShowToast={showToast} />
            )}
            {activeTab === 'bandcamp' && (
              <BandcampTab tracks={tracks} onShowToast={showToast} />
            )}
            {activeTab === 'stems' && (
              <StemLabTab currentTrack={currentTrack} onShowToast={showToast} />
            )}
            {activeTab === 'sequencer' && <SequencerTab onShowToast={showToast} />}
            {activeTab === 'merch' && <MerchStudioTab onShowToast={showToast} />}
            {activeTab === 'mastering' && (
              <MasteringSuiteTab
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onShowToast={showToast}
              />
            )}
            {activeTab === 'harvest' && <HarvestTab onShowToast={showToast} />}
            {activeTab === 'promo' && <PromoTab onShowToast={showToast} />}
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      <Toast message={toast.message} type={toast.type} visible={toast.visible} />

      {/* Google Docs Export Modal */}
      <GoogleDocsExportModal
        isOpen={isDocsModalOpen}
        onClose={() => setIsDocsModalOpen(false)}
        onShowToast={showToast}
      />

      {/* Vercel Analytics */}
      <Analytics />
    </div>
  );
}
