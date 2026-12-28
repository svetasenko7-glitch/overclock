import { once, pingPong, mix, easeInOutSine, easeOutCirc, clamp } from './utilities.js'

const loadProgress = (load) => clamp(load / 100, 0, 1)

const overclock = {
  driveWet: (load) => mix(0.01, 0.08, easeInOutSine(loadProgress(load))),

  pulseCutoff: (load, base) => base * mix(1, 1.5, once(load, 100)),
  pulseResonance: (load, base) => base + mix(0, 2.5, once(load, 100)),

  humGain: (load) => mix(0.1, 0.2, easeInOutSine(loadProgress(load))),
  humFilter: (load) => mix(140, 600, easeOutCirc(once(load, 100))),
  humLow: (load) => mix(42, 56, once(load, 100)),
  humHigh: (load) => mix(42.7, 62, once(load, 100)),

  crackleVolume: (load) => mix(-46, -36, once(load, 100)),

  masterGain: (load) => mix(1, 1.05, once(load, 100)),

  fluxCutoff: (load, base) => base * mix(1, 1.1, once(load, 100)),

  humBreath: (bar) => mix(0.93, 1.07, easeInOutSine(pingPong(bar, 8)))
}

export { overclock }
