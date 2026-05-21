// Procedural Sound Synthesizer using Web Audio API
// Perfect for low-latency horror ambience and aesthetic glitch sound effects.

let audioCtx: AudioContext | null = null;
let ambientOsc1: OscillatorNode | null = null;
let ambientOsc2: OscillatorNode | null = null;
let ambientFilter: BiquadFilterNode | null = null;
let ambientGain: GainNode | null = null;

const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

/**
 * Starts or updates a low industrial drone that models current narrative tension.
 * @param intensity Tension intensity from the AI Director (0.0 to 1.0)
 */
export const playAmbientHum = (intensity: number): void => {
  try {
    initAudio();
    if (!audioCtx) return;

    // Create components if they don't exist yet
    if (!ambientOsc1) {
      ambientOsc1 = audioCtx.createOscillator();
      ambientOsc2 = audioCtx.createOscillator();
      ambientFilter = audioCtx.createBiquadFilter();
      ambientGain = audioCtx.createGain();

      ambientOsc1.type = 'sawtooth';
      ambientOsc1.frequency.setValueAtTime(55, audioCtx.currentTime); // Low A

      ambientOsc2.type = 'triangle';
      ambientOsc2.frequency.setValueAtTime(55.5, audioCtx.currentTime); // Slightly detuned

      ambientFilter.type = 'lowpass';
      
      ambientOsc1.connect(ambientFilter);
      ambientOsc2.connect(ambientFilter);
      ambientFilter.connect(ambientGain);
      ambientGain.connect(audioCtx.destination);

      ambientOsc1.start();
      ambientOsc2.start();
    }

    const now = audioCtx.currentTime;
    
    // Scale parameters based on intensity
    // High intensity = louder, brighter, more vibrating detune
    const gainVal = 0.05 + intensity * 0.15;
    const filterFreq = 120 + intensity * 480; // filter opens up, letting in high industrial harshness
    const detuneVal = intensity * 15; // detune gets wider creating beating vibrations

    ambientGain.gain.setTargetAtTime(gainVal, now, 0.5);
    ambientFilter.frequency.setTargetAtTime(filterFreq, now, 0.5);
    ambientOsc2.detune.setTargetAtTime(detuneVal, now, 0.5);
  } catch (error) {
    console.error('AudioContext hum failed:', error);
  }
};

/**
 * Stops the industrial background drone.
 */
export const stopAmbientHum = (): void => {
  try {
    if (ambientGain && audioCtx) {
      ambientGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.3);
    }
  } catch (error) {
    // Ignore
  }
};

/**
 * Synthesizes a digital static/glitch pop.
 */
export const playGlitchSound = (): void => {
  try {
    initAudio();
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;

    osc.type = 'square';
    // Frequency sweeps down rapidly
    osc.frequency.setValueAtTime(2000 + Math.random() * 1000, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(now + 0.16);
  } catch (error) {
    // Ignore
  }
};

/**
 * Synthesizes a beautiful golden chimes chord for jackpot/big payouts.
 */
export const playGoldSound = (): void => {
  try {
    initAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C major pentatonic chord
    
    notes.forEach((freq, idx) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05); // arpeggiated
      osc.frequency.linearRampToValueAtTime(freq * 1.5, now + 0.5); // sliding chimes

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.05, now + idx * 0.05 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.3);
    });
  } catch (error) {
    // Ignore
  }
};

/**
 * Synthesizes a pneumatic cabin door slide.
 */
export const playDoorSound = (open: boolean): void => {
  try {
    initAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const noiseGain = audioCtx.createGain();
    
    osc.type = 'triangle';
    if (open) {
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.linearRampToValueAtTime(150, now + 0.8);
    } else {
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(70, now + 0.8);
    }

    noiseGain.gain.setValueAtTime(0.05, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

    osc.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(now + 0.8);
  } catch (error) {
    // Ignore
  }
};

/**
 * Synthesizes a deep rumbling elevator plunge catastrophe.
 */
export const playFailurePlungeSound = (): void => {
  try {
    initAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    
    // Low rumble frequency
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 2.0);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(now + 2.1);

    // Alarm sound
    const alarmOsc = audioCtx.createOscillator();
    const alarmGain = audioCtx.createGain();
    alarmOsc.type = 'sine';
    alarmOsc.frequency.setValueAtTime(440, now);
    // rapid wobble
    for (let i = 0; i < 20; i++) {
      alarmOsc.frequency.setValueAtTime(i % 2 === 0 ? 550 : 330, now + i * 0.1);
    }

    alarmGain.gain.setValueAtTime(0.08, now);
    alarmGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

    alarmOsc.connect(alarmGain);
    alarmGain.connect(audioCtx.destination);
    alarmOsc.start();
    alarmOsc.stop(now + 2.1);
  } catch (error) {
    // Ignore
  }
};

/**
 * Procedural selector click.
 */
export const playSelectSound = (): void => {
  try {
    initAudio();
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(now + 0.06);
  } catch (error) {
    // Ignore
  }
};
