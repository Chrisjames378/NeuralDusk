export interface Track {
  id: number;
  title: string;
  artist: string;
  duration: string;
  bpm: string;
  key: string;
  genre: string;
  isSynthetic: boolean;
  audioUrl?: string;
  coverArt?: string;
  frequencies: number[];
  lore?: string;
  description?: string;
  tags?: string[];
}

export interface Stem {
  id: string;
  name: string;
  type: 'drums' | 'bass' | 'chords' | 'texture' | 'vocals';
  volume: number; // 0 to 1
  pan: number; // -1 to 1
  muted: boolean;
  solo: boolean;
  color: string;
  description: string;
}

export type VisualizerTheme = 'cyber' | 'aurora' | 'monochrome' | 'neonrain' | 'subterranean';

export interface SequencerStep {
  active: boolean;
  accent?: boolean;
}

export interface SequencerTrack {
  id: string;
  name: string;
  shortName: string;
  color: string;
  steps: boolean[];
}

export interface MasteringSettings {
  subGain: number; // dB (-12 to +12)
  lowGain: number;
  midGain: number;
  highGain: number;
  airGain: number;
  saturation: number; // 0 to 100
  stereoWidth: number; // 0 to 200%
  threshold: number; // dB (-30 to 0)
  ceiling: number; // dB (-3 to 0)
  bypass: boolean;
  presetName: string;
}

export interface MerchItem {
  id: string;
  name: string;
  category: 'vinyl' | 'cassette' | 'tshirt' | 'hoodie';
  price: string;
  color: string;
  edition: string;
  previewImage: string;
}

export type TabId = 
  | 'visualizer' 
  | 'soundcloud' 
  | 'bandcamp' 
  | 'stems' 
  | 'sequencer' 
  | 'merch' 
  | 'mastering' 
  | 'harvest' 
  | 'promo';
