import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface SoundEffectsContextType {
  enabled: boolean;
  toggle: () => void;
  playHover: () => void;
  playClick: () => void;
  playSuccess: () => void;
}

const SoundEffectsContext = createContext<SoundEffectsContextType | null>(null);

interface SoundEffectsProviderProps {
  children: ReactNode;
}

export function SoundEffectsProvider({ children }: SoundEffectsProviderProps) {
  const [enabled, setEnabled] = useState(true);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  useEffect(() => {
    // Initialize audio context on first user interaction
    const handleFirstInteraction = () => {
      if (!audioContext) {
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        setAudioContext(context);
        window.removeEventListener('click', handleFirstInteraction);
      }
    };

    window.addEventListener('click', handleFirstInteraction);
    return () => window.removeEventListener('click', handleFirstInteraction);
  }, [audioContext]);

  const playSound = (frequency: number, duration: number, type: OscillatorType = 'sine') => {
    if (!enabled || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = 0.1;

    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + duration);

    setTimeout(() => {
      oscillator.stop();
    }, duration * 1000);
  };

  const playHover = () => {
    playSound(440, 0.1, 'sine');
  };

  const playClick = () => {
    playSound(580, 0.15, 'square');
  };

  const playSuccess = () => {
    playSound(440, 0.1, 'sine');
    setTimeout(() => playSound(880, 0.1, 'sine'), 100);
  };

  const toggle = () => {
    setEnabled(prev => !prev);
  };

  const value = {
    enabled,
    toggle,
    playHover,
    playClick,
    playSuccess,
  };

  return (
    <SoundEffectsContext.Provider value={value}>
      {children}
    </SoundEffectsContext.Provider>
  );
}

export function useSoundEffects() {
  const context = useContext(SoundEffectsContext);
  if (!context) {
    throw new Error('useSoundEffects must be used within a SoundEffectsProvider');
  }
  return context;
}

// Re-export the provider for convenience
export default SoundEffectsProvider;
