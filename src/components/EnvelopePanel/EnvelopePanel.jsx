import React, { PureComponent } from 'react'

import EnvelopeGraph from '../EnvelopeGraph/EnvelopeGraph.jsx'
import Knob from '../Knob/Knob.jsx'
import Surface from '../Surface/Surface.jsx'
import ToggleButtonSet from '../ToggleButtonSet/ToggleButtonSet.jsx'

const VOICE_BUTTON_WIDTH = '5.2rem'

const MELODY_KEYS = [
  'Cm',
  'C#m',
  'Dm',
  'Ebm',
  'Em',
  'Fm',
  'F#m',
  'Gm',
  'G#m',
  'Am',
  'Bbm',
  'Bm'
]

export default class EnvelopePanel extends PureComponent {
  render() {
    const {
      voices,
      selectedVoice,
      envelope,
      keyOffset,
      onVoiceSelect,
      onKeyChange,
      onEnvelopeChange,
      onPadChange
    } = this.props
    const voiceIds = Object.keys(voices)
    const voiceOptions = voiceIds.map((id) => ({
      label: voices[id].name,
      width: VOICE_BUTTON_WIDTH
    }))

    return (
      <section className="Module Module--envelope">
        <div className="Envelope-left">
          <div className="Envelope-head">
            <h2 className="Module-title">ENVELOPE</h2>
            <ToggleButtonSet
              options={voiceOptions}
              value={voices[selectedVoice].name}
              onChange={onVoiceSelect}
            />
            <label className="Envelope-key" htmlFor="melody-key">
              <select
                id="melody-key"
                className="Envelope-keySelect"
                value={keyOffset}
                onChange={onKeyChange}
                aria-label="Тональность мелодии"
              >
                {MELODY_KEYS.map((name, index) => (
                  <option key={name} value={index}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="Envelope-knobs">
            <Knob
              label="ATTACK"
              min={0}
              max={100}
              step={1}
              value={envelope.attack}
              onChange={(value) => onEnvelopeChange('attack', value)}
            />
            <Knob
              label="DECAY"
              min={0}
              max={100}
              step={1}
              value={envelope.decay}
              onChange={(value) => onEnvelopeChange('decay', value)}
            />
            <Knob
              label="SUSTAIN"
              min={0}
              max={100}
              step={1}
              value={envelope.sustain}
              onChange={(value) => onEnvelopeChange('sustain', value)}
            />
          </div>
        </div>

        <EnvelopeGraph
          className="Graph"
          attack={envelope.attack}
          decay={envelope.decay}
          sustain={envelope.sustain}
          release={envelope.release}
        />

        <Surface
          className="Surface--ad"
          name="ad"
          position={[envelope.attack, envelope.decay]}
          onChange={onPadChange}
        />
        <Surface
          className="Surface--sr"
          name="sr"
          position={[envelope.sustain, envelope.release]}
          onChange={onPadChange}
        />
      </section>
    )
  }
}
