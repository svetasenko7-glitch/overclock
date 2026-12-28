import React, { PureComponent } from 'react'

import Button from '../Button/Button.jsx'
import Knob from '../Knob/Knob.jsx'
import ToggleButtonSet from '../ToggleButtonSet/ToggleButtonSet.jsx'

const WAVES = [
  { label: 'SINE', width: '6.8rem' },
  { label: 'SAW', width: '6.1rem' },
  { label: 'SQUARE', width: '9.1rem' }
]

export default class CoreModule extends PureComponent {
  render() {
    const { selected, wave, detune, onWave, onDetune, onPanic } = this.props
    const className = selected
      ? 'Module Module--core Module--selected'
      : 'Module Module--core'

    return (
      <section className={className}>
        <div className="Module-head">
          <h2 className="Module-title">CORE</h2>
          <ToggleButtonSet options={WAVES} value={wave} onChange={onWave} />
        </div>

        <div className="Core-body">
          <Knob
            label="DETUNE"
            min={-100}
            max={100}
            step={1}
            value={detune}
            onChange={onDetune}
          />
          <Button
            className="Button--panic Panic"
            variant="primary"
            text="PANIC"
            onClick={onPanic}
          />
        </div>
      </section>
    )
  }
}
