import React, { PureComponent } from 'react'
import { engine } from '../javascript/AudioEngine.js'

import Button from '../components/Button/Button.jsx'
import ToggleButtonSet from '../components/ToggleButtonSet/ToggleButtonSet.jsx'
import Surface from '../components/Surface/Surface.jsx'
import Knob from '../components/Knob/Knob.jsx'
import EnvelopeGraph from '../components/EnvelopeGraph/EnvelopeGraph.jsx'

import './Container.css'

export default class Container extends PureComponent {
  constructor(props) {
    super(props)

    this.state = {
      masterVolume: 70,
      isPlaying: false,
      boost: false,
      surge: false,
      
      core: {
        wave: 'SAW',
        detune: 0,
        panic: false
      },
      pulse: {
        cutoff: 7200,
        resonance: 0.7,
        drive: 0
      },
      flux: {
        wet: 0.6,
        amount: 0.8,
        feedback: 0
      },
      envelopeSettings: { 
        attack: 20, 
        decay: 30, 
        sustain: 50, 
        release: 40 
      },      
      envelope: [
        { name: 'surface1', active: false, position: [50, 50] },
        { name: 'surface2', active: false, position: [50, 50] }
      ],
      
      bpm: 120,
      sequence: [
        { track: 'CORE', steps: [true, false, true, false, false, true, false, false] },
        { track: 'PULSE', steps: [false, true, false, true, false, false, true, false] },
        { track: 'FLUX', steps: [true, false, false, false, true, false, false, true] }
      ]
    }
  }

  componentDidMount() {
    document.body.addEventListener('mouseup', this.handleSurfacesInactive)
    document.body.addEventListener('click', this.initAudio, { once: true })
  }

  componentWillUnmount() {
    document.body.removeEventListener('mouseup', this.handleSurfacesInactive)
    document.body.removeEventListener('click', this.initAudio)
  }

  initAudio = async () => {
    await engine.start()
    engine.setMasterVolume(this.state.masterVolume)
    engine.updateSequence(this.state.sequence) 
    engine.setBPM(this.state.bpm)
  }

   handlePropertyValueChange = (module, property, value) => {
    this.setState((prevState) => ({
      [module]: {
        ...prevState[module],
        [property]: value
      }
    }))

    if (module === 'core') {
      if (property === 'wave') engine.setCoreWave(value)
      if (property === 'detune') engine.setCoreDetune(value)
    }
    if (module === 'pulse') {
      if (property === 'cutoff') engine.setFilterCutoff(value)
      if (property === 'resonance') engine.setFilterResonance(value)
    }
    if (module === 'flux') {
      if (property === 'wet') engine.setFluxWet(value)
      if (property === 'amount') engine.setFluxAmount(value)
      if (property === 'feedback') engine.setFluxFeedback(value)
    }
  }
  handleMasterVolumeChange = (property, value) => {
    this.setState({ masterVolume: value })
    engine.setMasterVolume(value)
  }

  handlePanic = () => {
    engine.panic()
    this.setState({ isPlaying: false, panic: true })
    setTimeout(() => this.setState({ panic: false }), 1000)
  }

   handlePlayToggle = async () => {
    await engine.start() 
    
    this.setState((prevState) => {
      const nextIsPlaying = !prevState.isPlaying
      engine.togglePlay(nextIsPlaying)
      return { isPlaying: nextIsPlaying }
    })
  }

  handleSurfaceActive = (name) => {
    const envelope = structuredClone(this.state.envelope)
    envelope.forEach(effect => {
      if (effect.name === name) effect.active = true
    })
    this.setState({ envelope })
  }

  handleSurfacesInactive = () => {
    const envelope = structuredClone(this.state.envelope)
    envelope.forEach(effect => {
      effect.active = false
    })
    this.setState({ envelope })
  }

 handleSurfaceValueChange = (name, position) => {
  const envelope = structuredClone(this.state.envelope)
  envelope.forEach(effect => {
    if (effect.name === name) effect.position = position
  })
  
  const newSettings = { ...this.state.envelopeSettings }

  if (name === 'surface1') {
    newSettings.attack = position[0]  // X = Attack
    newSettings.decay = position[1]   // Y = Decay
  } else if (name === 'surface2') {
    newSettings.sustain = position[0] // X = Sustain
    newSettings.release = position[1] // Y = Release
  }

  this.setState({ envelope, envelopeSettings: newSettings })
}

  handleStepClick = (trackIndex, stepIndex) => {
    const sequence = structuredClone(this.state.sequence)
    sequence[trackIndex].steps[stepIndex] = !sequence[trackIndex].steps[stepIndex]
    this.setState({ sequence })
  }

  render() {
    const { masterVolume, isPlaying, core, pulse, flux, envelope, bpm, sequence } = this.state

    return (
      <div className="SynthApp">
        
        <header className="Header">
          <div className="Logo">OVERCLOCK</div>
          
          <div className="VolumeControl">
            <div className="label">VOLUME: {masterVolume}%</div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={masterVolume} 
              onChange={(e) => this.handleMasterVolumeChange('volume', parseInt(e.target.value))}
              className="volume-slider"
            />
          </div>

          <div className="Transport">
            <Button 
              text={isPlaying ? 'PAUSE' : 'PLAY'} 
              handleClick={this.handlePlayToggle} 
            />
            <div className="MiniButtons">
              <Button text="BOOST" handleClick={() => this.setState({ boost: !this.state.boost })} />
              <Button text="SURGE" handleClick={() => this.setState({ surge: !this.state.surge })} />
            </div>
          </div>
        </header>

        <section className="Row1">
          <div className="Module">
            <h2>CORE</h2>
            <div className="ModuleContent">
              <ToggleButtonSet 
                title="" 
                options={['SINE', 'SAW', 'SQUARE']} 
                value={core.wave} 
                handleClick={(val) => this.handlePropertyValueChange('core', 'wave', val)} 
              />
              <div className="Controls">
                <Knob 
                  name="DETUNE" 
                  property="detune" 
                  value={core.detune} 
                  min={-100} 
                  max={100} 
                  handleChange={(prop, val) => this.handlePropertyValueChange('core', prop, val)} 
                />
                <Button 
                  text="PANIC" 
                  handleClick={this.handlePanic} 
                />
              </div>
            </div>
          </div>

          <div className="Module">
            <h2>PULSE</h2>
            <div className="ModuleContent">
              <div className="Controls">
                <Knob name="CUTOFF" property="cutoff" value={pulse.cutoff} min={20} max={20000} handleChange={(p, v) => this.handlePropertyValueChange('pulse', p, v)} />
                <Knob name="RESONANCE" property="resonance" value={pulse.resonance} min={0} max={20} handleChange={(p, v) => this.handlePropertyValueChange('pulse', p, v)} />
                <Knob name="DRIVE" property="drive" value={pulse.drive} min={0} max={100} handleChange={(p, v) => this.handlePropertyValueChange('pulse', p, v)} />
              </div>
            </div>
          </div>

          <div className="Module">
            <h2>FLUX</h2>
            <div className="ModuleContent">
              <div className="Controls">
                <Knob name="WET" property="wet" value={flux.wet} min={0} max={1} handleChange={(p, v) => this.handlePropertyValueChange('flux', p, v)} />
                <Knob name="AMOUNT" property="amount" value={flux.amount} min={0} max={1} handleChange={(p, v) => this.handlePropertyValueChange('flux', p, v)} />
                <Knob name="FEEDBACK" property="feedback" value={flux.feedback} min={0} max={1} handleChange={(p, v) => this.handlePropertyValueChange('flux', p, v)} />
              </div>
            </div>
          </div>
        </section>

        <section className="Module Row2">
            <h2>ENVELOPE</h2>
            <div className="ModuleContent EnvelopeContent">
              
              <EnvelopeGraph 
                a={this.state.envelopeSettings.attack} 
                d={this.state.envelopeSettings.decay} 
                s={this.state.envelopeSettings.sustain} 
                r={this.state.envelopeSettings.release} 
              />
              
              <div className="SurfaceGroup">
                {envelope.map((effect) => (
                  <Surface
                    key={effect.name}
                    name={effect.name}
                    options={effect}
                    handleSurfaceActive={this.handleSurfaceActive}
                    handleSurfaceValueChange={this.handleSurfaceValueChange}
                  />
                ))}
              </div>
            </div>
        </section>

        <section className="Module">
            <h2>SEQUENCER</h2>
            <div className="ModuleContent SequencerContent">
              
              <div className="Steps">
                {sequence.map((track, trackIndex) => (
                  <div className="Track" key={track.track}>
                    <span className="label">{track.track}</span>
                    {track.steps.map((isActive, stepIndex) => (
                      <div 
                        key={stepIndex} 
                        className={`Step ${isActive ? 'active' : ''}`}
                        onClick={() => this.handleStepClick(trackIndex, stepIndex)}
                      ></div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="BPMBlock">
                <Knob name="BPM" property="bpm" value={bpm} min={60} max={180} handleChange={(p, v) => this.setState({ bpm: v })} />
              </div>

            </div>
        </section>

        <section className="KeyboardModule">
            <div className="Keyboard">
              {['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'].map((note) => (
                <div 
                  className="Key white" 
                  key={note}
                  onClick={() => engine.playNote(note)}
                >
                  {note}
                </div>
              ))}
            </div>
          </section>

      </div>
    )
  }
}