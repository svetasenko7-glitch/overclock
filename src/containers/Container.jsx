import React, { PureComponent } from 'react'

import Header from '../components/Header/Header.jsx'
import CoreModule from '../components/CoreModule/CoreModule.jsx'
import PulseModule from '../components/PulseModule/PulseModule.jsx'
import FluxModule from '../components/FluxModule/FluxModule.jsx'
import EnvelopePanel from '../components/EnvelopePanel/EnvelopePanel.jsx'
import SequencerPanel from '../components/SequencerPanel/SequencerPanel.jsx'
import Keyboard from '../components/Keyboard/Keyboard.jsx'
import LoadMeter from '../components/LoadMeter/LoadMeter.jsx'
import { clamp } from '../javascript/utilities.js'

export default class Container extends PureComponent {
  constructor(props) {
    super(props)

    const { voices } = props

    this.state = {
      masterVolume: props.master.volumePercent,
      isPlaying: false,
      boost: false,
      surge: false,

      selectedVoice: 'flux',

      wave: voices.core.wave,
      detune: voices.core.detune,

      cutoff: voices.pulse.cutoff,
      resonance: voices.pulse.resonance,
      drive: voices.pulse.drive,

      fluxWet: voices.flux.wet,
      fluxAmount: voices.flux.amount,
      fluxFeedback: voices.flux.feedback,

      envelopes: {
        core: { ...voices.core.envelope },
        pulse: { ...voices.pulse.envelope },
        flux: { ...voices.flux.envelope }
      },

      bpm: props.transport.bpm,
      keyOffset: props.transport.keyOffset,
      steps: props.sequencer.getSteps(),
      activeStep: -1,
      load: 0
    }
  }

  componentDidMount() {
    document.addEventListener('pointerdown', this.handleFirstInteraction, true)
    document.addEventListener('keydown', this.handleFirstInteraction, true)

    this.frame = requestAnimationFrame(this.updateScreen)
  }

  componentWillUnmount() {
    document.removeEventListener('pointerdown', this.handleFirstInteraction, true)
    document.removeEventListener('keydown', this.handleFirstInteraction, true)
    cancelAnimationFrame(this.frame)
    window.removeEventListener('pointermove', this.handleBpmPointerMove)
    window.removeEventListener('pointerup', this.handleBpmPointerUp)
    window.removeEventListener('pointercancel', this.handleBpmPointerUp)
  }

  handleFirstInteraction = () => {
    this.props.transport.init()
    document.removeEventListener('pointerdown', this.handleFirstInteraction, true)
    document.removeEventListener('keydown', this.handleFirstInteraction, true)
  }

  updateScreen = () => {
    const activeStep = this.props.sequencer.getActiveStepNow()
    const load = this.props.load.getNow()

    if (activeStep !== this.state.activeStep || load !== this.state.load) {
      this.setState({ activeStep, load })
    }

    this.frame = requestAnimationFrame(this.updateScreen)
  }

  nudge = (voice, amount) => {
    this.props.load.nudge(voice, amount)
  }

  handleWave = (wave) => {
    this.setState({ wave })
    this.props.voices.core.setWave(wave)
    this.nudge('core', this.props.load.toggle)
  }

  handleDetune = (detune) => {
    this.setState({ detune })
    this.props.voices.core.setDetune(detune)
    this.nudge('core', this.props.load.knob)
  }

  handleCutoff = (cutoff) => {
    this.setState({ cutoff })
    this.props.voices.pulse.setCutoff(cutoff)
    this.nudge('pulse', this.props.load.knob)
  }

  handleResonance = (resonance) => {
    this.setState({ resonance })
    this.props.voices.pulse.setResonance(resonance)
    this.nudge('pulse', this.props.load.knob)
  }

  handleDrive = (drive) => {
    this.setState({ drive })
    this.props.voices.pulse.setDrive(drive)
    this.nudge('pulse', this.props.load.knob)
  }

  handleFluxWet = (fluxWet) => {
    this.setState({ fluxWet })
    this.props.voices.flux.setWet(fluxWet)
    this.nudge('flux', this.props.load.knob)
  }

  handleFluxAmount = (fluxAmount) => {
    this.setState({ fluxAmount })
    this.props.voices.flux.setAmount(fluxAmount)
    this.nudge('flux', this.props.load.knob)
  }

  handleFluxFeedback = (fluxFeedback) => {
    this.setState({ fluxFeedback })
    this.props.voices.flux.setFeedback(fluxFeedback)
    this.nudge('flux', this.props.load.knob)
  }

  handleEnvelope = (part, value) => {
    const voice = this.state.selectedVoice
    const envelope = { ...this.state.envelopes[voice], [part]: value }

    this.setState((state) => ({
      envelopes: { ...state.envelopes, [voice]: envelope }
    }))

    this.props.voices[voice].setEnvelope(envelope)
    this.nudge(voice, this.props.load.knob)
  }

  handlePadChange = (name, [x, y]) => {
    const voice = this.state.selectedVoice
    const partX = name === 'ad' ? 'attack' : 'sustain'
    const partY = name === 'ad' ? 'decay' : 'release'
    const envelope = { ...this.state.envelopes[voice], [partX]: x, [partY]: y }

    this.setState((state) => ({
      envelopes: { ...state.envelopes, [voice]: envelope }
    }))

    this.props.voices[voice].setEnvelope(envelope)
    this.nudge(voice, this.props.load.pad)
  }

  handleVoiceSelect = (name) => {
    const voice = Object.values(this.props.voices).find((item) => item.name === name)
    if (voice) this.setState({ selectedVoice: voice.id })
  }

  handleKeyChange = (event) => {
    const keyOffset = Number(event.target.value)
    this.setState({ keyOffset })
    this.props.transport.setKeyOffset(keyOffset)
  }

  handleMasterVolume = (masterVolume) => {
    this.setState({ masterVolume })
    this.props.master.setVolume(masterVolume)
  }

  handlePlayToggle = () => {
    this.props.transport.init()

    const isPlaying = !this.state.isPlaying
    this.props.transport.setPlaying(isPlaying)
    this.setState({ isPlaying })
  }

  handleBoost = () => {
    const boost = !this.state.boost
    this.setState({ boost })
    this.props.master.setBoost(boost)
  }

  handleSurge = () => {
    const surge = !this.state.surge
    this.setState({ surge })
    this.props.master.setSurge(surge)
  }

  handlePanic = () => {
    this.props.transport.panic()
    this.setState({ isPlaying: false, activeStep: -1, load: 0 })
  }

  handleStepToggle = (voice, stepIndex) => {
    const steps = this.props.sequencer.toggleStep(voice, stepIndex)
    const isOn = steps[voice][stepIndex]

    this.setState({ steps })
    this.nudge(voice, isOn ? this.props.load.toggle : -this.props.load.toggle)
  }

  setBpm = (bpm) => {
    const next = clamp(Math.round(bpm), 60, 180)
    if (next === this.state.bpm) return

    this.setState({ bpm: next })
    this.props.transport.setBpm(next)

    Object.keys(this.props.voices).forEach((voice) => {
      this.nudge(voice, this.props.load.knob)
    })
  }

  handleBpmPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()

    this.bpmPointerId = event.pointerId
    this.bpmStartY = event.clientY
    this.bpmStartValue = this.state.bpm
    window.addEventListener('pointermove', this.handleBpmPointerMove)
    window.addEventListener('pointerup', this.handleBpmPointerUp)
    window.addEventListener('pointercancel', this.handleBpmPointerUp)
  }

  handleBpmPointerMove = (event) => {
    if (this.bpmPointerId !== event.pointerId) return
    this.setBpm(this.bpmStartValue + (this.bpmStartY - event.clientY) / 2)
  }

  handleBpmPointerUp = (event) => {
    if (this.bpmPointerId !== event.pointerId) return

    this.bpmPointerId = null
    window.removeEventListener('pointermove', this.handleBpmPointerMove)
    window.removeEventListener('pointerup', this.handleBpmPointerUp)
    window.removeEventListener('pointercancel', this.handleBpmPointerUp)
  }

  handleBpmKeyDown = (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
      event.preventDefault()
      this.setBpm(this.state.bpm + 1)
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      event.preventDefault()
      this.setBpm(this.state.bpm - 1)
    }
  }

  handleNoteOn = (note) => {
    const voice = this.state.selectedVoice

    this.props.voices[voice].playNote(note)
    this.nudge(voice, this.props.load.key)
  }

  render() {
    const {
      masterVolume,
      isPlaying,
      boost,
      surge,
      selectedVoice,
      wave,
      detune,
      cutoff,
      resonance,
      drive,
      fluxWet,
      fluxAmount,
      fluxFeedback,
      envelopes,
      bpm,
      keyOffset,
      steps,
      activeStep,
      load
    } = this.state

    const { voices } = this.props
    const selectedEnvelope = envelopes[selectedVoice]
    const hot = load >= this.props.load.hotFrom

    return (
      <div className={hot ? 'stage stage--hot' : 'stage'}>
        <Header
          masterVolume={masterVolume}
          isPlaying={isPlaying}
          boost={boost}
          surge={surge}
          onVolume={this.handleMasterVolume}
          onPlayToggle={this.handlePlayToggle}
          onBoost={this.handleBoost}
          onSurge={this.handleSurge}
        />

        <div className="Modules">
          <CoreModule
            selected={selectedVoice === 'core'}
            wave={wave}
            detune={detune}
            onWave={this.handleWave}
            onDetune={this.handleDetune}
            onPanic={this.handlePanic}
          />
          <PulseModule
            selected={selectedVoice === 'pulse'}
            cutoff={cutoff}
            resonance={resonance}
            drive={drive}
            onCutoff={this.handleCutoff}
            onResonance={this.handleResonance}
            onDrive={this.handleDrive}
          />
          <FluxModule
            selected={selectedVoice === 'flux'}
            wet={fluxWet}
            amount={fluxAmount}
            feedback={fluxFeedback}
            onWet={this.handleFluxWet}
            onAmount={this.handleFluxAmount}
            onFeedback={this.handleFluxFeedback}
          />
        </div>

        <EnvelopePanel
          voices={voices}
          selectedVoice={selectedVoice}
          envelope={selectedEnvelope}
          keyOffset={keyOffset}
          onVoiceSelect={this.handleVoiceSelect}
          onKeyChange={this.handleKeyChange}
          onEnvelopeChange={this.handleEnvelope}
          onPadChange={this.handlePadChange}
        />

        <SequencerPanel
          voices={voices}
          steps={steps}
          activeStep={activeStep}
          bpm={bpm}
          onStepToggle={this.handleStepToggle}
          onBpmPointerDown={this.handleBpmPointerDown}
          onBpmKeyDown={this.handleBpmKeyDown}
        />

        <Keyboard onNoteOn={this.handleNoteOn} />

        <LoadMeter value={load} hotFrom={this.props.load.hotFrom} />
      </div>
    )
  }
}
