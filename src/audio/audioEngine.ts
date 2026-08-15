import { MasteringSettings } from '../types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private mediaStreamDest: MediaStreamAudioDestinationNode | null = null;
  
  // Mastering DSP chain nodes
  private subFilter: BiquadFilterNode | null = null;
  private lowFilter: BiquadFilterNode | null = null;
  private midFilter: BiquadFilterNode | null = null;
  private highFilter: BiquadFilterNode | null = null;
  private airFilter: BiquadFilterNode | null = null;
  private waveshaper: WaveShaperNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;

  // Track playback state
  private isPlaying: boolean = false;
  private synthTimer: any = null;
  private customAudio: HTMLAudioElement | null = null;
  private customAudioSource: MediaElementAudioSourceNode | null = null;

  // Stems audio nodes
  private stemGains: Map<string, GainNode> = new Map();
  private stemInterval: any = null;

  // Sequencer scheduler
  private sequencerTimer: any = null;
  private currentStep: number = 0;

  constructor() {
    // Lazy initialized on first user interaction
  }

  public init() {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.8;
      this.analyser.minDecibels = -90;
      this.analyser.maxDecibels = -10;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      this.mediaStreamDest = this.ctx.createMediaStreamDestination();

      this.setupMasteringChain();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private setupMasteringChain() {
    if (!this.ctx || !this.analyser || !this.masterGain || !this.mediaStreamDest) return;

    // Sub Filter (40Hz peak/shelf)
    this.subFilter = this.ctx.createBiquadFilter();
    this.subFilter.type = 'peaking';
    this.subFilter.frequency.value = 45;
    this.subFilter.Q.value = 1.2;

    // Low Filter (160Hz)
    this.lowFilter = this.ctx.createBiquadFilter();
    this.lowFilter.type = 'peaking';
    this.lowFilter.frequency.value = 160;
    this.lowFilter.Q.value = 1.0;

    // Mid Filter (1000Hz)
    this.midFilter = this.ctx.createBiquadFilter();
    this.midFilter.type = 'peaking';
    this.midFilter.frequency.value = 1000;
    this.midFilter.Q.value = 0.8;

    // High Filter (5000Hz)
    this.highFilter = this.ctx.createBiquadFilter();
    this.highFilter.type = 'peaking';
    this.highFilter.frequency.value = 5000;
    this.highFilter.Q.value = 0.9;

    // Air Filter (12kHz High Shelf)
    this.airFilter = this.ctx.createBiquadFilter();
    this.airFilter.type = 'highshelf';
    this.airFilter.frequency.value = 12000;

    // Tape Saturation Waveshaper
    this.waveshaper = this.ctx.createWaveShaper();
    this.waveshaper.curve = this.makeDistortionCurve(0);
    this.waveshaper.oversample = '2x';

    // Glue Compressor
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -12;
    this.compressor.knee.value = 6;
    this.compressor.ratio.value = 3;
    this.compressor.attack.value = 0.015;
    this.compressor.release.value = 0.25;

    // Brickwall Limiter
    this.limiter = this.ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -0.5;
    this.limiter.knee.value = 0;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.001;
    this.limiter.release.value = 0.1;

    // Connect DSP Chain:
    // MasterGain -> Sub -> Low -> Mid -> High -> Air -> Waveshaper -> Compressor -> Limiter -> Analyser -> Destination & MediaStreamDest
    this.masterGain
      .connect(this.subFilter)
      .connect(this.lowFilter)
      .connect(this.midFilter)
      .connect(this.highFilter)
      .connect(this.airFilter)
      .connect(this.waveshaper)
      .connect(this.compressor)
      .connect(this.limiter)
      .connect(this.analyser);

    this.analyser.connect(this.ctx.destination);
    this.analyser.connect(this.mediaStreamDest);
  }

  private makeDistortionCurve(amount: number): Float32Array {
    const k = typeof amount === 'number' ? amount : 0;
    const nSamples = 44100;
    const curve = new Float32Array(nSamples);
    const deg = Math.PI / 180;
    for (let i = 0; i < nSamples; ++i) {
      const x = (i * 2) / nSamples - 1;
      if (k === 0) {
        curve[i] = x;
      } else {
        curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
      }
    }
    return curve;
  }

  public updateMastering(settings: MasteringSettings) {
    if (!this.subFilter || !this.lowFilter || !this.midFilter || !this.highFilter || !this.airFilter || !this.waveshaper || !this.compressor || !this.limiter) {
      return;
    }

    if (settings.bypass) {
      this.subFilter.gain.value = 0;
      this.lowFilter.gain.value = 0;
      this.midFilter.gain.value = 0;
      this.highFilter.gain.value = 0;
      this.airFilter.gain.value = 0;
      this.waveshaper.curve = this.makeDistortionCurve(0);
      this.compressor.threshold.value = 0;
    } else {
      this.subFilter.gain.value = settings.subGain;
      this.lowFilter.gain.value = settings.lowGain;
      this.midFilter.gain.value = settings.midGain;
      this.highFilter.gain.value = settings.highGain;
      this.airFilter.gain.value = settings.airGain;
      this.waveshaper.curve = this.makeDistortionCurve(settings.saturation * 0.4);
      this.compressor.threshold.value = settings.threshold;
      this.limiter.threshold.value = settings.ceiling;
    }
  }

  public setMasterVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
    }
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getMediaStream(): MediaStream | null {
    return this.mediaStreamDest ? this.mediaStreamDest.stream : null;
  }

  public getFrequencyData(array: Uint8Array): void {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(array);
    }
  }

  public getTimeDomainData(array: Uint8Array): void {
    if (this.analyser) {
      this.analyser.getByteTimeDomainData(array);
    }
  }

  public getBandMetrics(): {
    sub: number;     // 20-60 Hz (normalized 0..1)
    bass: number;    // 60-250 Hz
    mid: number;     // 250-2000 Hz
    high: number;    // 2000-8000 Hz
    air: number;     // 8000-20000 Hz
    overall: number; // RMS average
  } {
    if (!this.analyser || !this.isPlaying) {
      return { sub: 0, bass: 0, mid: 0, high: 0, air: 0, overall: 0 };
    }

    const bufferLength = this.analyser.frequencyBinCount;
    const data = new Uint8Array(bufferLength);
    this.analyser.getByteFrequencyData(data);

    // With sampleRate ~44100Hz and fftSize 512, each bin is ~86.13Hz
    // Bin 0: ~0-86 Hz (Sub)
    // Bin 1-3: ~86-258 Hz (Bass)
    // Bin 3-23: ~258-2000 Hz (Mid)
    // Bin 23-93: ~2000-8000 Hz (High)
    // Bin 93-255: ~8000-22050 Hz (Air)

    const avgRange = (start: number, end: number) => {
      let sum = 0;
      let count = 0;
      const e = Math.min(end, data.length);
      for (let i = start; i < e; i++) {
        sum += data[i];
        count++;
      }
      return count > 0 ? (sum / count) / 255 : 0;
    };

    const sub = avgRange(0, 2);
    const bass = avgRange(2, 6);
    const mid = avgRange(6, 25);
    const high = avgRange(25, 95);
    const air = avgRange(95, 255);
    const overall = (sub + bass + mid + high + air) / 5;

    return { sub, bass, mid, high, air, overall };
  }

  // --- Track Playback (Synthetic or Custom) ---
  public playTrack(trackId: number, isSynthetic: boolean, customFileUrl?: string, onTick?: (cur: number) => void) {
    this.init();
    this.stopTrack();
    this.isPlaying = true;

    if (!isSynthetic && customFileUrl) {
      if (!this.customAudio) {
        this.customAudio = new Audio(customFileUrl);
        this.customAudio.loop = true;
      } else {
        this.customAudio.src = customFileUrl;
      }
      this.customAudio.play();

      if (!this.customAudioSource && this.ctx && this.masterGain) {
        this.customAudioSource = this.ctx.createMediaElementSource(this.customAudio);
        this.customAudioSource.connect(this.masterGain);
      }
    } else {
      // Procedural Future Garage Audio Synthesis Engine
      const chordSets = [
        [130.81, 196.00, 261.63, 311.13], // C minor / Ebmaj
        [110.00, 164.81, 220.00, 277.18], // F# minor / A
        [123.47, 185.00, 246.94, 293.66], // A minor / B
      ];
      const chords = chordSets[(trackId - 1) % chordSets.length] || chordSets[0];

      let beatCount = 0;
      this.synthTimer = setInterval(() => {
        if (!this.isPlaying || !this.ctx || !this.masterGain) return;

        const now = this.ctx.currentTime;
        beatCount++;

        // 1. Sub Bass Hit (38Hz - 55Hz sweep)
        if (beatCount % 2 === 1) {
          const subOsc = this.ctx.createOscillator();
          const subGain = this.ctx.createGain();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(chords[0] / 2, now);
          subOsc.frequency.exponentialRampToValueAtTime(chords[0] / 4, now + 0.5);

          subGain.gain.setValueAtTime(0.45, now);
          subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

          subOsc.connect(subGain);
          subGain.connect(this.masterGain);
          subOsc.start(now);
          subOsc.stop(now + 0.65);
        }

        // 2. Melancholic Atmospheric Chords (Triangle pads with subtle chorus)
        chords.forEach((freq, i) => {
          if (!this.ctx || !this.masterGain) return;
          const pad = this.ctx.createOscillator();
          const padGain = this.ctx.createGain();
          pad.type = i % 2 === 0 ? 'triangle' : 'sine';
          pad.frequency.setValueAtTime(freq, now);
          // subtle detune
          pad.detune.setValueAtTime(i * 3 - 4, now);

          padGain.gain.setValueAtTime(0.04, now);
          padGain.gain.linearRampToValueAtTime(0.12, now + 0.25);
          padGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

          pad.connect(padGain);
          padGain.connect(this.masterGain);
          pad.start(now);
          pad.stop(now + 1.4);
        });

        // 3. Crisp 2-Step Ghost Rim & Vinyl Shimmer
        const noise = this.ctx.createBufferSource();
        const bufferSize = this.ctx.sampleRate * 0.08;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        noise.buffer = buffer;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = beatCount % 4 === 2 ? 'bandpass' : 'highpass';
        noiseFilter.frequency.value = 3500;
        noiseFilter.Q.value = 3;

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.08, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.masterGain);

        noise.start(now);
        noise.stop(now + 0.08);

        if (onTick) onTick(beatCount);
      }, 550);
    }
  }

  public stopTrack() {
    this.isPlaying = false;
    if (this.synthTimer) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  // --- Stem Lab Multi-Track Synth ---
  public playStems(stems: { id: string; type: string; volume: number; muted: boolean; solo: boolean }[]) {
    this.init();
    this.stopStems();

    const hasSolo = stems.some((s) => s.solo);

    this.stemInterval = setInterval(() => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;

      stems.forEach((stem) => {
        const isAudible = hasSolo ? stem.solo : !stem.muted;
        if (!isAudible || stem.volume <= 0.01) return;

        const gainNode = this.ctx!.createGain();
        gainNode.gain.setValueAtTime(stem.volume * 0.35, now);
        gainNode.connect(this.masterGain!);

        if (stem.type === 'drums') {
          // 2-Step Drum Transient
          const kickOsc = this.ctx!.createOscillator();
          kickOsc.frequency.setValueAtTime(120, now);
          kickOsc.frequency.exponentialRampToValueAtTime(45, now + 0.12);
          const kickGain = this.ctx!.createGain();
          kickGain.gain.setValueAtTime(0.6, now);
          kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          kickOsc.connect(kickGain).connect(gainNode);
          kickOsc.start(now);
          kickOsc.stop(now + 0.2);
        } else if (stem.type === 'bass') {
          // 38Hz Sub Bass
          const subOsc = this.ctx!.createOscillator();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(38.8, now);
          const subGain = this.ctx!.createGain();
          subGain.gain.setValueAtTime(0.7, now);
          subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
          subOsc.connect(subGain).connect(gainNode);
          subOsc.start(now);
          subOsc.stop(now + 0.6);
        } else if (stem.type === 'chords' || stem.type === 'vocals') {
          // Pad / Vocal chop
          const pad = this.ctx!.createOscillator();
          pad.type = 'triangle';
          pad.frequency.setValueAtTime(261.63, now);
          const padGain = this.ctx!.createGain();
          padGain.gain.setValueAtTime(0.3, now);
          padGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
          pad.connect(padGain).connect(gainNode);
          pad.start(now);
          pad.stop(now + 0.8);
        } else if (stem.type === 'texture') {
          // Rain / Vinyl Crackle
          const crackle = this.ctx!.createBufferSource();
          const bufferSize = this.ctx!.sampleRate * 0.15;
          const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.2;
          }
          crackle.buffer = buffer;
          crackle.connect(gainNode);
          crackle.start(now);
          crackle.stop(now + 0.15);
        }
      });
    }, 600);
  }

  public stopStems() {
    if (this.stemInterval) {
      clearInterval(this.stemInterval);
      this.stemInterval = null;
    }
  }

  // --- 909 Beat Sequencer Engine ---
  public triggerDrumSound(instrument: string) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    switch (instrument) {
      case 'kick': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain).connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      }
      case 'snare': {
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.frequency.setValueAtTime(190, now);
        oscGain.gain.setValueAtTime(0.4, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(oscGain).connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.12);

        // Noise snap
        const noise = this.ctx.createBufferSource();
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.12, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noise.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1800;
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.45, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        noise.connect(filter).connect(noiseGain).connect(this.masterGain);
        noise.start(now);
        noise.stop(now + 0.15);
        break;
      }
      case 'closed_hat': {
        const noise = this.ctx.createBufferSource();
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.05, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noise.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 7500;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        noise.connect(filter).connect(gain).connect(this.masterGain);
        noise.start(now);
        noise.stop(now + 0.05);
        break;
      }
      case 'open_hat': {
        const noise = this.ctx.createBufferSource();
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.35, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noise.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 6000;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        noise.connect(filter).connect(gain).connect(this.masterGain);
        noise.start(now);
        noise.stop(now + 0.35);
        break;
      }
      case 'shaker': {
        const noise = this.ctx.createBufferSource();
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.04, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        noise.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 5200;
        filter.Q.value = 4;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        noise.connect(filter).connect(gain).connect(this.masterGain);
        noise.start(now);
        noise.stop(now + 0.04);
        break;
      }
      case 'sub808': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain).connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.45);
        break;
      }
      case 'rain_fx': {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain).connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.5);
        break;
      }
    }
  }

  public startSequencer(
    tracks: { id: string; steps: boolean[] }[],
    bpm: number,
    swing: number,
    onStep: (step: number) => void
  ) {
    this.init();
    this.stopSequencer();
    this.currentStep = 0;

    const intervalMs = (60000 / bpm) / 4; // 16th note interval

    const scheduleNext = () => {
      onStep(this.currentStep);

      // Trigger active instruments on this step
      tracks.forEach((trk) => {
        if (trk.steps[this.currentStep]) {
          this.triggerDrumSound(trk.id);
        }
      });

      // Calculate next step and swing delay
      const isOdd = this.currentStep % 2 === 1;
      const swingOffset = isOdd ? (intervalMs * (swing / 100) * 0.4) : -(intervalMs * (swing / 100) * 0.2);
      const nextDelay = Math.max(20, intervalMs + swingOffset);

      this.currentStep = (this.currentStep + 1) % 16;
      this.sequencerTimer = setTimeout(scheduleNext, nextDelay);
    };

    scheduleNext();
  }

  public stopSequencer() {
    if (this.sequencerTimer) {
      clearTimeout(this.sequencerTimer);
      this.sequencerTimer = null;
    }
  }
}

export const audioEngine = new AudioEngine();
