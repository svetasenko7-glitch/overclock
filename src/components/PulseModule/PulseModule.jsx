import React, { PureComponent } from 'react'

import Knob from '../Knob/Knob.jsx'

export default class PulseModule extends PureComponent {
  render() {
    const { selected, cutoff, resonance, drive, onCutoff, onResonance, onDrive } =
      this.props
    const className = selected
      ? 'Module Module--pulse Module--selected'
      : 'Module Module--pulse'

    return (
      <section className={className}>
        <h2 className="Module-title">PULSE</h2>

        <div className="Pulse-knobs">
          <Knob
            label="CUTOFF"
            min={20}
            max={20000}
            step={1}
            value={cutoff}
            onChange={onCutoff}
          />
          <Knob
            label="RESONANCE"
            min={0}
            max={20}
            step={0.1}
            value={resonance}
            onChange={onResonance}
          />
          <Knob
            label="DRIVE"
            min={0}
            max={100}
            step={1}
            value={drive}
            onChange={onDrive}
          />
        </div>
      </section>
    )
  }
}
