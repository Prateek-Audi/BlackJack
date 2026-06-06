const SOUND_STORAGE_KEY = 'blackjack-sound-enabled';
const MUSIC_STORAGE_KEY = 'blackjack-music-enabled';

let audioContext: AudioContext | null = null;
let backgroundGain: GainNode | null = null;
let backgroundOscillators: OscillatorNode[] = [];

const isBrowser = typeof window !== 'undefined';

const getStoredBoolean = (key: string, defaultValue: boolean) => {
    if (!isBrowser) return defaultValue;
    const value = window.localStorage.getItem(key);
    if (value === 'true') return true;
    if (value === 'false') return false;
    return defaultValue;
};

const setStoredBoolean = (key: string, value: boolean) => {
    if (!isBrowser) return;
    window.localStorage.setItem(key, value ? 'true' : 'false');
};

const getAudioContext = (): AudioContext | null => {
    if (!isBrowser) return null;
    if (!audioContext) {
        audioContext = new window.AudioContext();
    }
    return audioContext;
};

const createTone = (
    frequency: number,
    duration = 0.12,
    volume = 0.14,
    type: OscillatorType = 'sine'
) => {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
        void ctx.resume();
    }

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
};

export const isSoundEnabled = () => getStoredBoolean(SOUND_STORAGE_KEY, true);
export const isMusicEnabled = () => getStoredBoolean(MUSIC_STORAGE_KEY, false);

export const setSoundEnabled = (enabled: boolean) => {
    setStoredBoolean(SOUND_STORAGE_KEY, enabled);
};

export const setMusicEnabled = (enabled: boolean) => {
    setStoredBoolean(MUSIC_STORAGE_KEY, enabled);
    if (enabled) {
        startBackgroundMusic();
    } else {
        stopBackgroundMusic();
    }
};

export const playSound = (action: 'bet' | 'deal' | 'hit' | 'stand' | 'double' | 'split' | 'surrender' | 'dealer' | 'round-end' | 'chip') => {
    if (!isSoundEnabled()) return;
    const mapping: Record<string, { freq: number; type: OscillatorType; duration?: number }> = {
        bet: { freq: 420, type: 'triangle', duration: 0.12 },
        deal: { freq: 280, type: 'square', duration: 0.14 },
        hit: { freq: 520, type: 'sine', duration: 0.08 },
        stand: { freq: 220, type: 'triangle', duration: 0.14 },
        double: { freq: 660, type: 'square', duration: 0.16 },
        split: { freq: 580, type: 'triangle', duration: 0.14 },
        surrender: { freq: 160, type: 'sine', duration: 0.18 },
        dealer: { freq: 320, type: 'square', duration: 0.16 },
        'round-end': { freq: 760, type: 'sine', duration: 0.22 },
        chip: { freq: 880, type: 'triangle', duration: 0.1 },
    };
    const sound = mapping[action];
    if (sound) {
        createTone(sound.freq, sound.duration, 0.12, sound.type);
    }
};

export const startBackgroundMusic = () => {
    if (!isMusicEnabled()) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
        void ctx.resume();
    }
    if (backgroundGain) return;

    backgroundGain = ctx.createGain();
    backgroundGain.gain.value = 0.02;
    backgroundGain.connect(ctx.destination);

    const createOsc = (frequency: number) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = frequency;
        osc.connect(backgroundGain!);
        osc.start();
        return osc;
    };

    backgroundOscillators = [createOsc(110), createOsc(176)];
};

export const stopBackgroundMusic = () => {
    backgroundOscillators.forEach((osc) => {
        try {
            osc.stop();
        } catch {
            // ignore
        }
    });
    backgroundOscillators = [];
    if (backgroundGain) {
        try {
            backgroundGain.disconnect();
        } catch {
            // ignore
        }
        backgroundGain = null;
    }
};

export const syncBackgroundMusic = () => {
    if (isMusicEnabled()) {
        startBackgroundMusic();
    } else {
        stopBackgroundMusic();
    }
};
