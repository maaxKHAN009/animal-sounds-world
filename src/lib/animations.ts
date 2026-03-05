// Animation utilities for game elements

export const AnimationUtils = {
  // Oscillation for swaying trees, floating effects
  oscillate: (time: number, amplitude: number = 1, frequency: number = 0.003): number => {
    return Math.sin(time * frequency) * amplitude;
  },

  // Wave animation for water
  wave: (x: number, time: number, wavelength: number = 40, amplitude: number = 3): number => {
    return Math.sin((x + time * 2) / wavelength) * amplitude;
  },

  // Breathing/pulsing effect
  pulse: (time: number, minScale: number = 0.95, maxScale: number = 1.05): number => {
    return minScale + (maxScale - minScale) * (Math.sin(time * 0.005) + 1) / 2;
  },

  // Easing functions
  easeInOutQuad: (t: number): number => {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  },

  easeOutQuad: (t: number): number => {
    return 1 - (1 - t) * (1 - t);
  },

  // Bob up and down (for animals/NPCs)
  bob: (time: number, amplitude: number = 3, frequency: number = 0.004): number => {
    return Math.sin(time * frequency) * amplitude - amplitude / 2;
  },

  // Perlin-like noise for terrain variation (simple hash-based)
  seededRandom: (seed: number): number => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  },
};

export default AnimationUtils;
