/**
 * Web Audio API based ambient sound generator
 * Creates synthetic ambient sounds when audio files are not available
 */

export class AmbientSoundGenerator {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, { oscillators: OscillatorNode[], gainNodes: GainNode[], isPlaying: boolean }> = new Map();

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  async initializeAudioContext() {
    if (!this.audioContext) return false;
    
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    return true;
  }

  createRainSound(volume: number = 0.5): { play: () => void, stop: () => void, setVolume: (vol: number) => void } {
    if (!this.audioContext) {
      return { play: () => {}, stop: () => {}, setVolume: () => {} };
    }

    const masterGain = this.audioContext.createGain();
    masterGain.connect(this.audioContext.destination);
    masterGain.gain.value = volume;

    let noiseBuffer: AudioBuffer | null = null;
    let noiseSource: AudioBufferSourceNode | null = null;

    // Create white noise for rain
    const createNoiseBuffer = () => {
      const bufferSize = this.audioContext!.sampleRate * 2; // 2 seconds
      const buffer = this.audioContext!.createBuffer(1, bufferSize, this.audioContext!.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      return buffer;
    };

    const play = () => {
      if (!this.audioContext || noiseSource) return;

      noiseBuffer = createNoiseBuffer();
      noiseSource = this.audioContext.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      // Add filtering to make it sound more like rain
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      filter.Q.value = 0.5;

      noiseSource.connect(filter);
      filter.connect(masterGain);
      noiseSource.start();
    };

    const stop = () => {
      if (noiseSource) {
        noiseSource.stop();
        noiseSource = null;
      }
    };

    const setVolume = (vol: number) => {
      masterGain.gain.value = vol;
    };

    return { play, stop, setVolume };
  }

  createOceanSound(volume: number = 0.5): { play: () => void, stop: () => void, setVolume: (vol: number) => void } {
    if (!this.audioContext) {
      return { play: () => {}, stop: () => {}, setVolume: () => {} };
    }

    const masterGain = this.audioContext.createGain();
    masterGain.connect(this.audioContext.destination);
    masterGain.gain.value = volume;

    let oscillators: OscillatorNode[] = [];
    let gainNodes: GainNode[] = [];

    const play = () => {
      if (!this.audioContext) return;

      // Create multiple oscillators for ocean wave effect
      for (let i = 0; i < 3; i++) {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.value = 80 + i * 20; // Low frequencies for ocean waves
        
        // Create wave-like amplitude modulation
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        lfo.frequency.value = 0.1 + i * 0.05; // Very slow modulation
        lfoGain.gain.value = 0.3;
        
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        
        gain.gain.value = 0.1;
        osc.connect(gain);
        gain.connect(masterGain);
        
        osc.start();
        lfo.start();
        
        oscillators.push(osc);
        gainNodes.push(gain);
      }
    };

    const stop = () => {
      oscillators.forEach(osc => osc.stop());
      oscillators = [];
      gainNodes = [];
    };

    const setVolume = (vol: number) => {
      masterGain.gain.value = vol;
    };

    return { play, stop, setVolume };
  }

  createForestSound(volume: number = 0.5): { play: () => void, stop: () => void, setVolume: (vol: number) => void } {
    if (!this.audioContext) {
      return { play: () => {}, stop: () => {}, setVolume: () => {} };
    }

    const masterGain = this.audioContext.createGain();
    masterGain.connect(this.audioContext.destination);
    masterGain.gain.value = volume;

    let noiseSource: AudioBufferSourceNode | null = null;
    let oscillators: OscillatorNode[] = [];

    const play = () => {
      if (!this.audioContext) return;

      // Create filtered noise for wind/leaves
      const bufferSize = this.audioContext.sampleRate * 3;
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.1;
      }

      noiseSource = this.audioContext.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;

      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500;

      noiseSource.connect(filter);
      filter.connect(masterGain);
      noiseSource.start();

      // Add occasional bird chirps (very subtle)
      const createChirp = () => {
        if (!this.audioContext) return;
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.frequency.value = 800 + Math.random() * 400;
        gain.gain.value = 0.02;
        
        osc.connect(gain);
        gain.connect(masterGain);
        
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.1);
        
        // Random next chirp
        setTimeout(createChirp, Math.random() * 10000 + 5000);
      };

      createChirp();
    };

    const stop = () => {
      if (noiseSource) {
        noiseSource.stop();
        noiseSource = null;
      }
      oscillators.forEach(osc => osc.stop());
      oscillators = [];
    };

    const setVolume = (vol: number) => {
      masterGain.gain.value = vol;
    };

    return { play, stop, setVolume };
  }

  createFireplaceSound(volume: number = 0.5): { play: () => void, stop: () => void, setVolume: (vol: number) => void } {
    if (!this.audioContext) {
      return { play: () => {}, stop: () => {}, setVolume: () => {} };
    }

    const masterGain = this.audioContext.createGain();
    masterGain.connect(this.audioContext.destination);
    masterGain.gain.value = volume;

    let noiseSource: AudioBufferSourceNode | null = null;

    const play = () => {
      if (!this.audioContext) return;

      // Create crackling fire sound with filtered noise
      const bufferSize = this.audioContext.sampleRate * 2;
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        // Create crackling pattern
        const crackle = Math.random() > 0.99 ? Math.random() * 0.5 : 0;
        const base = (Math.random() * 2 - 1) * 0.1;
        output[i] = base + crackle;
      }

      noiseSource = this.audioContext.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;

      // Filter to make it sound more like fire
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 300;
      filter.Q.value = 2;

      noiseSource.connect(filter);
      filter.connect(masterGain);
      noiseSource.start();
    };

    const stop = () => {
      if (noiseSource) {
        noiseSource.stop();
        noiseSource = null;
      }
    };

    const setVolume = (vol: number) => {
      masterGain.gain.value = vol;
    };

    return { play, stop, setVolume };
  }

  getSoundGenerator(soundId: string, volume: number = 0.5) {
    switch (soundId) {
      case 'scape-1': // Gentle Rain
        return this.createRainSound(volume);
      case 'scape-2': // Forest Night
        return this.createForestSound(volume);
      case 'scape-3': // Ocean Waves
        return this.createOceanSound(volume);
      case 'scape-4': // Cozy Fireplace
        return this.createFireplaceSound(volume);
      default:
        return { play: () => {}, stop: () => {}, setVolume: () => {} };
    }
  }
}
