const mute = false

const master = {
  volume: -6,
  limiter: -1,
  volumePercent: 70
}

const transport = {
  bpm: 120,

  keyOffset: 0
}

const load = {
  key: 3.5,
  step: 0.7,
  toggle: 1.5,
  knob: 0.08,
  pad: 0.3,
  cool: 0.6,

  crackleFrom: 101,
  hotFrom: 88
}

const core = {
  name: 'CORE',
  synth: {
    volume: -6,
    detune: 0,
    portamento: 0.05,
    oscillator: { type: 'sawtooth' },
    envelope: {
      attack: 0.02,
      decay: 0.3,
      sustain: 0.4,
      release: 0.5
    },
    filter: {
      Q: 0.8,
      type: 'lowpass',
      rolloff: -12
    },
    filterEnvelope: {
      attack: 0.005,
      decay: 0.2,
      sustain: 0.15,
      release: 0.4,
      baseFrequency: 100,
      octaves: 2
    }
  },
  channel: {
    volume: 0,
    pan: -0.5,
    mute: mute,
    solo: false
  },

  wave: 'SAW',
  detune: 0,

  envelope: { attack: 30, decay: 44, sustain: 83, release: 77 },

  notes: ['C2', 'C2', 'G1', 'C2', 'Eb2', 'C2', 'G1', 'Bb1'],

  steps: [false, true, true, false, true, false, true, true]
}

const pulse = {
  name: 'PULSE',
  noiseSynth: {
    noise: { type: 'white' },
    envelope: {
      attack: 0.001,
      decay: 0.08,
      sustain: 0
    },
    volume: -14
  },
  metalSynth: {
    volume: -24,
    frequency: 220,
    envelope: {
      attack: 0.001,
      decay: 0.06,
      release: 0.015
    },
    harmonicity: 3,
    modulationIndex: 16,
    resonance: 3000,
    octaves: 1.2
  },
  filter: {
    type: 'lowpass',
    frequency: 5200,
    Q: 0.7
  },
  distortion: {
    wet: 0,
    distortion: 0.55,
    oversample: '4x'
  },
  channel: {
    volume: 0,
    pan: 0,
    mute: mute,
    solo: false
  },
  cutoff: 5200,
  resonance: 0.7,
  drive: 0,
  envelope: { attack: 5, decay: 40, sustain: 0, release: 20 },
  steps: Array(8).fill(false)
}

const flux = {
  name: 'FLUX',
  synth: {
    volume: -10,
    oscillator: { type: 'triangle' },
    envelope: {
      attack: 0.02,
      decay: 0.3,
      sustain: 0.4,
      release: 0.5
    }
  },

  filter: {
    type: 'lowpass',
    frequency: 1700,
    Q: 0.4,
    rolloff: -12
  },
  delay: {
    wet: 0.22,
    delayTime: 0.28,
    feedback: 0.08,
    maxDelayTime: 1
  },
  channel: {
    volume: 0,
    pan: 0.5,
    mute: mute,
    solo: false
  },
  wet: 0.22,
  amount: 0.5,
  feedback: 0.08,
  envelope: { attack: 8, decay: 32, sustain: 48, release: 42 },
  notes: ['C4', 'Eb4', 'G4', 'Bb4', 'C5', 'Bb4', 'G4', 'Eb4'],
  steps: [true, true, true, false, false, true, true, false]
}

const tunes = {
  master,
  transport,
  load,
  voices: { core, pulse, flux }
}

export { tunes }
