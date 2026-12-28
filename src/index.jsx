import { createRoot } from 'react-dom/client'

import { tunes } from './javascript/tunes.js'
import * as controller from './javascript/controller.js'
import Container from './containers/Container.jsx'

const { voices } = tunes

const props = {
  master: {
    volumePercent: tunes.master.volumePercent,
    setVolume: controller.setMasterVolume,
    setBoost: controller.setBoost,
    setSurge: controller.setSurge
  },

  transport: {
    bpm: tunes.transport.bpm,
    keyOffset: tunes.transport.keyOffset,
    init: controller.init,
    setPlaying: controller.setPlaying,
    setBpm: controller.setBpm,
    setKeyOffset: controller.setKeyOffset,
    panic: controller.panic
  },

  load: {
    ...tunes.load,
    nudge: controller.nudgeLoad,
    getNow: controller.getLoadNow
  },

  sequencer: {
    getSteps: controller.getSteps,
    toggleStep: controller.toggleStep,
    getActiveStepNow: controller.getActiveStepNow
  },

  voices: {
    core: {
      id: 'core',
      name: voices.core.name,
      wave: voices.core.wave,
      detune: voices.core.detune,
      envelope: voices.core.envelope,
      setWave: controller.setCoreWave,
      setDetune: controller.setCoreDetune,
      setEnvelope: (envelope) => controller.setEnvelope('core', envelope),
      playNote: (note) => controller.playNote('core', note)
    },

    pulse: {
      id: 'pulse',
      name: voices.pulse.name,
      cutoff: voices.pulse.cutoff,
      resonance: voices.pulse.resonance,
      drive: voices.pulse.drive,
      envelope: voices.pulse.envelope,
      setCutoff: controller.setPulseCutoff,
      setResonance: controller.setPulseResonance,
      setDrive: controller.setPulseDrive,
      setEnvelope: (envelope) => controller.setEnvelope('pulse', envelope),
      playNote: (note) => controller.playNote('pulse', note)
    },

    flux: {
      id: 'flux',
      name: voices.flux.name,
      wet: voices.flux.wet,
      amount: voices.flux.amount,
      feedback: voices.flux.feedback,
      envelope: voices.flux.envelope,
      setWet: controller.setFluxWet,
      setAmount: controller.setFluxAmount,
      setFeedback: controller.setFluxFeedback,
      setEnvelope: (envelope) => controller.setEnvelope('flux', envelope),
      playNote: (note) => controller.playNote('flux', note)
    }
  }
}

const root = createRoot(document.getElementById('root'))
root.render(<Container {...props} />)
