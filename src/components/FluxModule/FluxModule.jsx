import React, { PureComponent } from 'react'

import Knob from '../Knob/Knob.jsx'

export default class FluxModule extends PureComponent {
  render() {
    const { selected, wet, amount, feedback, onWet, onAmount, onFeedback } =
      this.props
    const className = selected
      ? 'Module Module--flux Module--selected'
      : 'Module Module--flux'

    return (
      <section className={className}>
        <h2 className="Module-title">FLUX</h2>

        <div className="Flux-knobs">
          <Knob
            label="WET"
            min={0}
            max={1}
            step={0.01}
            value={wet}
            onChange={onWet}
          />
          <Knob
            label="AMOUNT"
            min={0}
            max={1}
            step={0.01}
            value={amount}
            onChange={onAmount}
          />
          <Knob
            label="FEEDBACK"
            min={0}
            max={1}
            step={0.01}
            value={feedback}
            onChange={onFeedback}
          />
        </div>
      </section>
    )
  }
}
