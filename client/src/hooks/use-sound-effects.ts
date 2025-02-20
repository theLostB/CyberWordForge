export function useSoundEffects() {
  const playSound = (frequency: number, duration: number) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gainNode.gain.value = 0.1;

    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + duration);
    
    setTimeout(() => {
      oscillator.stop();
      audioContext.close();
    }, duration * 1000);
  };

  return {
    playHover: () => playSound(440, 0.1),
    playClick: () => playSound(580, 0.15),
    playSuccess: () => {
      playSound(440, 0.1);
      setTimeout(() => playSound(880, 0.1), 100);
    },
  };
}
