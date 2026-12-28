import React, { PureComponent } from 'react'

export default class SequencerPanel extends PureComponent {
  render() {
    const {
      voices,
      steps,
      activeStep,
      bpm,
      onStepToggle,
      onBpmPointerDown,
      onBpmKeyDown
    } = this.props
    const voiceIds = Object.keys(voices)

    return (
      <section className="Module Module--sequencer">
        <div className="Seq-left">
          <h2 className="Module-title">SEQUENCER</h2>

          <div className="Seq-labels" aria-hidden="true">
            {voiceIds.map((id) => (
              <span className="Seq-label" key={id}>
                {voices[id].name}
              </span>
            ))}
          </div>
        </div>

        <div className="Seq-tracks">
          <div className="Seq-numbers" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <span className="Seq-number" key={index}>
                {index + 1}
              </span>
            ))}
          </div>

          <div className="Seq-steps">
            {voiceIds.map((id) =>
              steps[id].map((active, stepIndex) => {
                const classes = ['Step']
                if (active) classes.push('active')
                if (activeStep === stepIndex) classes.push('playing')

                return (
                  <button
                    key={`${id}-${stepIndex}`}
                    type="button"
                    className={classes.join(' ')}
                    aria-label={`${voices[id].name}, шаг ${stepIndex + 1}`}
                    aria-pressed={active}
                    onClick={() => onStepToggle(id, stepIndex)}
                    onMouseDown={(event) => event.preventDefault()}
                  />
                )
              })
            )}
          </div>
        </div>

        <div
          className="Bpm"
          role="spinbutton"
          tabIndex={0}
          aria-label="Tempo"
          aria-valuemin={60}
          aria-valuemax={180}
          aria-valuenow={bpm}
          onPointerDown={onBpmPointerDown}
          onKeyDown={onBpmKeyDown}
        >
          <span className="Bpm-label">BPM</span>
          <span className="Bpm-value">{bpm}</span>
        </div>
      </section>
    )
  }
}
