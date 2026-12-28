import * as Tone from 'tone'

import { tunes } from './tunes.js'
import { overclock } from './automation.js'
import { clamp } from './utilities.js'

import {
  getEffectsStoreItem,
  updateEffectsStoreItem
} from './store.js'

const WAVES = {
  SINE: 'sine',
  SAW: 'sawtooth',
  SQUARE: 'square'
}

const STEP_TIMES = [
  '0:0:0',
  '0:0:2',
  '0:1:0',
  '0:1:2',
  '0:2:0',
  '0:2:2',
  '0:3:0',
  '0:3:2'
]

let initialized = false
let transport = null
let activeStep = -1
let keyOffset = 0
let coolTimer = null
let crackleTimer = null

const loads = { core: 0, pulse: 0, flux: 0 }

const steps = {
  core: [...tunes.voices.core.steps],
  pulse: [...tunes.voices.pulse.steps],
  flux: [...tunes.voices.flux.steps]
}

let coreSynth = null
let pulseNoise = null
let pulseMetal = null
let pulseFilter = null
let pulseDistortion = null
let fluxSynth = null
let fluxFilter = null
let fluxDelay = null

let masterVolume = null
let masterVibrato = null
let masterOverdrive = null

let reactorGain = null
let reactorFilter = null
let humLow = null
let humHigh = null
let crackle = null

const parts = {}
let stepClock = null

let volumePercent = tunes.master.volumePercent
let boost = false
let pulseCutoffBase = tunes.voices.pulse.cutoff
let pulseResonanceBase = tunes.voices.pulse.resonance

const gainToDb = (gain) => Tone.gainToDb(Math.max(gain, 0.0001))

function transposeNote(note) {
  if (!keyOffset) return note
  return Tone.Frequency(note).transpose(keyOffset).toNote()
}

function setKeyOffset(offset) {
  keyOffset = clamp(Math.round(offset), 0, 11)
}

function rampEffectValue(name, paramGroup, value, time = 0.9, startTime) {
  const node = getEffectsStoreItem(name)
  if (!node) return

  const target = node[paramGroup]
  if (target && typeof target.linearRampTo === 'function') {
    if (startTime !== undefined) {
      target.linearRampTo(value, time, startTime)
    } else {
      target.linearRampTo(value, time)
    }
  } else if (target) {
    target.value = value
  }
}

function barAt(time) {
  return Math.round(transport.getTicksAtTime(time)) / (transport.PPQ * 4)
}

function initMaster() {
  const limiter = new Tone.Limiter(tunes.master.limiter).toDestination()
  masterVolume = new Tone.Volume(tunes.master.volume).connect(limiter)
  masterVibrato = new Tone.Vibrato({ frequency: 5, depth: 0.1, wet: 0 }).connect(
    masterVolume
  )
  masterOverdrive = new Tone.Distortion({ distortion: 0.3, wet: 0.01 }).connect(
    masterVibrato
  )

  updateEffectsStoreItem('masterVolume', masterVolume)
  updateEffectsStoreItem('masterVibrato', masterVibrato)
  updateEffectsStoreItem('masterOverdrive', masterOverdrive)
}

function initCore() {
  const { core } = tunes.voices
  const { volume, ...synthOptions } = core.synth

  coreSynth = new Tone.MonoSynth(synthOptions)
  if (volume !== undefined) coreSynth.volume.value = volume

  const channel = new Tone.Channel(core.channel).connect(masterOverdrive)
  coreSynth.connect(channel)

  updateEffectsStoreItem('coreSynth', coreSynth)
}

function initPulse() {
  const { pulse } = tunes.voices
  const { volume: noiseVolume, ...noiseOptions } = pulse.noiseSynth
  const { volume: metalVolume, ...metalOptions } = pulse.metalSynth

  pulseNoise = new Tone.NoiseSynth(noiseOptions)
  if (noiseVolume !== undefined) pulseNoise.volume.value = noiseVolume

  pulseMetal = new Tone.MetalSynth(metalOptions)
  if (metalVolume !== undefined) pulseMetal.volume.value = metalVolume

  pulseFilter = new Tone.Filter(pulse.filter)
  pulseDistortion = new Tone.Distortion(pulse.distortion)

  const channel = new Tone.Channel(pulse.channel).connect(masterOverdrive)

  pulseNoise.chain(pulseFilter, pulseDistortion, channel)
  pulseMetal.chain(pulseFilter, pulseDistortion, channel)

  updateEffectsStoreItem('pulseNoise', pulseNoise)
  updateEffectsStoreItem('pulseMetal', pulseMetal)
  updateEffectsStoreItem('pulseFilter', pulseFilter)
  updateEffectsStoreItem('pulseDistortion', pulseDistortion)
}

function initFlux() {
  const { flux } = tunes.voices
  const { volume, ...synthOptions } = flux.synth

  fluxSynth = new Tone.PolySynth(Tone.Synth, synthOptions)
  if (volume !== undefined) fluxSynth.volume.value = volume

  fluxFilter = new Tone.Filter(flux.filter)
  fluxDelay = new Tone.FeedbackDelay(flux.delay)

  const channel = new Tone.Channel(flux.channel).connect(masterOverdrive)
  fluxSynth.chain(fluxFilter, fluxDelay, channel)

  updateEffectsStoreItem('fluxSynth', fluxSynth)
  updateEffectsStoreItem('fluxFilter', fluxFilter)
  updateEffectsStoreItem('fluxDelay', fluxDelay)
}

function initReactor() {
  reactorGain = new Tone.Gain(0.1).connect(masterVolume)
  reactorFilter = new Tone.Filter({ type: 'lowpass', frequency: 140, Q: 6 }).connect(
    reactorGain
  )

  const lowGain = new Tone.Gain(0.26).connect(reactorFilter)
  humLow = new Tone.Oscillator(42, 'sawtooth').connect(lowGain)

  const highGain = new Tone.Gain(0.09).connect(reactorFilter)
  humHigh = new Tone.Oscillator(42.7, 'triangle').connect(highGain)

  const noiseGain = new Tone.Gain(0.16).connect(reactorFilter)
  const humNoise = new Tone.Noise('brown').connect(noiseGain)

  const crackleFilter = new Tone.Filter({ type: 'lowpass', frequency: 2500 }).connect(
    masterVolume
  )
  crackle = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.001, decay: 0.015, sustain: 0 }
  })
  crackle.volume.value = -46
  crackle.connect(crackleFilter)

  humLow.start()
  humHigh.start()
  humNoise.start()

  updateEffectsStoreItem('reactorGain', reactorGain)
  updateEffectsStoreItem('reactorFilter', reactorFilter)
  updateEffectsStoreItem('humLow', humLow)
  updateEffectsStoreItem('humHigh', humHigh)
  updateEffectsStoreItem('crackle', crackle)
}

function triggerVoiceStep(voice, step, time) {
  if (voice === 'core') {
    coreSynth.triggerAttackRelease(transposeNote(tunes.voices.core.notes[step]), '8n', time, 0.65)
  } else if (voice === 'pulse') {
    pulseNoise.triggerAttackRelease('16n', time, 0.5)
    pulseMetal.triggerAttackRelease(step % 2 === 0 ? 'C4' : 'G4', '32n', time, 0.35)
  } else if (voice === 'flux') {
    fluxSynth.triggerAttackRelease(transposeNote(tunes.voices.flux.notes[step]), '8n', time, 0.55)
  }

  Tone.getDraw().schedule(() => {
    nudgeLoad(voice, tunes.load.step)
  }, time)
}

function initSequencer() {
  Object.keys(steps).forEach((voice) => {
    const events = STEP_TIMES.map((time, step) => ({ time, step }))

    const part = new Tone.Part((time, event) => {
      if (!steps[voice][event.step]) return
      triggerVoiceStep(voice, event.step, time)
    }, events)

    part.loop = true
    part.loopEnd = '1m'
    part.start(0)
    parts[voice] = part
  })

  stepClock = new Tone.Sequence(
    (time, step) => {
      Tone.getDraw().schedule(() => {
        activeStep = step
      }, time)
    },
    [0, 1, 2, 3, 4, 5, 6, 7],
    '8n'
  )
  stepClock.start(0)
}

function initAutomation() {
  transport.scheduleRepeat((time) => {
    rampEffectValue(
      'reactorFilter',
      'frequency',
      overclock.humFilter(getLoadNow()) * overclock.humBreath(barAt(time)),
      0.2,
      time
    )
  }, '16n')
}

function initLoad() {
  coolTimer = setInterval(() => {
    let changed = false

    Object.keys(loads).forEach((voice) => {
      if (loads[voice] > 0) {
        loads[voice] = Math.max(0, loads[voice] - tunes.load.cool)
        changed = true
      }
    })

    if (changed) applyLoad(0.3)
  }, 120)

  crackleTimer = setInterval(() => {
    if (!initialized) return

    const load = getLoadNow() / 100
    const from = tunes.load.crackleFrom / 100
    if (load <= from) return

    const chance = ((load - from) / (1 - from)) * 0.16
    if (Math.random() < chance) crackle.triggerAttackRelease('32n', Tone.now())
  }, 85)
}

function nudgeLoad(voice, delta) {
  if (!(voice in loads)) return
  loads[voice] = clamp(loads[voice] + delta, 0, 100)
  applyLoad()
}

function getLoadNow() {
  return clamp(loads.core + loads.pulse + loads.flux, 0, 100)
}

function applyLoad(rampTime = 0.9) {
  const load = getLoadNow()

  rampEffectValue('masterOverdrive', 'wet', overclock.driveWet(load), rampTime)
  rampEffectValue(
    'masterVolume',
    'volume',
    gainToDb((volumePercent / 100) * (boost ? 1.6 : 1) * overclock.masterGain(load)),
    rampTime
  )

  rampEffectValue(
    'pulseFilter',
    'frequency',
    overclock.pulseCutoff(load, pulseCutoffBase),
    rampTime
  )
  rampEffectValue(
    'pulseFilter',
    'Q',
    overclock.pulseResonance(load, pulseResonanceBase),
    rampTime
  )

  rampEffectValue('reactorGain', 'gain', overclock.humGain(load), rampTime)
  rampEffectValue('reactorFilter', 'frequency', overclock.humFilter(load), rampTime)
  rampEffectValue(
    'fluxFilter',
    'frequency',
    overclock.fluxCutoff(load, tunes.voices.flux.filter.frequency),
    rampTime
  )
  rampEffectValue('humLow', 'frequency', overclock.humLow(load), rampTime)
  rampEffectValue('humHigh', 'frequency', overclock.humHigh(load), rampTime)
  rampEffectValue('crackle', 'volume', overclock.crackleVolume(load), rampTime)
}

function updateEffectParam(name, type, paramGroup, param, value) {
  const node = getEffectsStoreItem(name)
  if (!node) return

  if (type === 'synth') {
    if (paramGroup != null) {
      node.set({
        [`${paramGroup}`]: {
          [`${param}`]: value
        }
      })
    } else {
      node.set({
        [`${param}`]: value
      })
    }
  } else {
    node[paramGroup][param] = value
  }
}

function setMasterVolume(percent) {
  volumePercent = clamp(percent, 0, 100)
  applyLoad()
}

function setBoost(value) {
  boost = value
  applyLoad()
}

function setSurge(value) {
  updateEffectParam('masterVibrato', 'effect', 'wet', 'value', value ? 0.6 : 0)
}

function setBpm(bpm) {
  const target = transport || Tone.getTransport()
  target.bpm.value = clamp(Math.round(bpm), 60, 180)
}

function setCoreWave(wave) {
  updateEffectParam(
    'coreSynth',
    'synth',
    'oscillator',
    'type',
    WAVES[wave] || 'sawtooth'
  )
}

function setCoreDetune(value) {
  updateEffectParam('coreSynth', 'synth', null, 'detune', value)
}

function setPulseCutoff(value) {
  pulseCutoffBase = value
  applyLoad()
}

function setPulseResonance(value) {
  pulseResonanceBase = value
  applyLoad()
}

function setPulseDrive(value) {
  updateEffectParam('pulseDistortion', 'effect', 'wet', 'value', clamp(value / 100, 0, 1))
}

function setFluxWet(value) {
  updateEffectParam('fluxDelay', 'effect', 'wet', 'value', clamp(value, 0, 1))
}

function setFluxAmount(value) {
  updateEffectParam(
    'fluxDelay',
    'effect',
    'delayTime',
    'value',
    0.05 + clamp(value, 0, 1) * 0.45
  )
}

function setFluxFeedback(value) {
  updateEffectParam('fluxDelay', 'effect', 'feedback', 'value', clamp(value, 0, 0.9))
}

function toToneEnvelope({ attack, decay, sustain, release }) {
  return {
    attack: 0.001 + (attack / 100) * 1.5,
    decay: 0.01 + (decay / 100) * 1.5,
    sustain: clamp(sustain / 100, 0, 1),
    release: 0.01 + (release / 100) * 2
  }
}

function setEnvelope(voice, envelope) {
  const toneEnvelope = toToneEnvelope(envelope)
  let synthNames = []

  if (voice === 'core') synthNames = ['coreSynth']
  if (voice === 'pulse') synthNames = ['pulseNoise', 'pulseMetal']
  if (voice === 'flux') synthNames = ['fluxSynth']

  synthNames.forEach((name) => {
    Object.keys(toneEnvelope).forEach((param) => {
      updateEffectParam(name, 'synth', 'envelope', param, toneEnvelope[param])
    })
  })
}

function playNote(voice, note) {
  if (!initialized) return

  if (voice === 'core') {
    coreSynth.triggerAttackRelease(transposeNote(note), '8n', Tone.now(), 1)
  } else if (voice === 'pulse') {
    pulseNoise.triggerAttackRelease('16n', Tone.now(), 0.9)
    pulseMetal.triggerAttackRelease(note, '32n', Tone.now(), 0.75)
  } else if (voice === 'flux') {
    fluxSynth.triggerAttackRelease(transposeNote(note), '8n', Tone.now(), 1)
  }
}

function init() {
  if (initialized) return
  initialized = true

  Tone.start()

  transport = Tone.getTransport()

  initMaster()
  initCore()
  initPulse()
  initFlux()
  initReactor()
  initSequencer()
  initAutomation()
  initLoad()

  setMasterVolume(tunes.master.volumePercent)
  setBpm(tunes.transport.bpm)
  setKeyOffset(tunes.transport.keyOffset)
  setCoreWave(tunes.voices.core.wave)
  setCoreDetune(tunes.voices.core.detune)
  setPulseCutoff(tunes.voices.pulse.cutoff)
  setPulseResonance(tunes.voices.pulse.resonance)
  setPulseDrive(tunes.voices.pulse.drive)
  setFluxWet(tunes.voices.flux.wet)
  setFluxAmount(tunes.voices.flux.amount)
  setFluxFeedback(tunes.voices.flux.feedback)
  setEnvelope('core', tunes.voices.core.envelope)
  setEnvelope('pulse', tunes.voices.pulse.envelope)
  setEnvelope('flux', tunes.voices.flux.envelope)
}

function setPlaying(isPlaying) {
  if (!initialized) init()

  const target = transport || Tone.getTransport()

  if (isPlaying) {
    if (target.state !== 'started') target.start()
  } else {
    target.pause()
    activeStep = -1
  }
}

function panic() {
  if (!initialized) {
    loads.core = 0
    loads.pulse = 0
    loads.flux = 0
    return
  }

  coreSynth.triggerRelease()
  fluxSynth.releaseAll()
  pulseNoise.triggerRelease()
  pulseMetal.triggerRelease()

  transport.stop()
  transport.position = 0
  activeStep = -1

  loads.core = 0
  loads.pulse = 0
  loads.flux = 0
  applyLoad(0.25)
}

function getSteps() {
  return {
    core: [...steps.core],
    pulse: [...steps.pulse],
    flux: [...steps.flux]
  }
}

function toggleStep(voice, index) {
  if (!(voice in steps)) return getSteps()
  steps[voice][index] = !steps[voice][index]
  return getSteps()
}

function getActiveStepNow() {
  return activeStep
}

export {
  init,
  setPlaying,
  panic,
  setBpm,
  setKeyOffset,
  setMasterVolume,
  setBoost,
  setSurge,
  setCoreWave,
  setCoreDetune,
  setPulseCutoff,
  setPulseResonance,
  setPulseDrive,
  setFluxWet,
  setFluxAmount,
  setFluxFeedback,
  setEnvelope,
  playNote,
  getSteps,
  toggleStep,
  getActiveStepNow,
  nudgeLoad,
  getLoadNow
}
