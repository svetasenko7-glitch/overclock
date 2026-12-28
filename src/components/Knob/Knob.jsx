import React, { PureComponent } from 'react'

const SWEEP = 270

export default class Knob extends PureComponent {
  constructor(props) {
    super(props)
    this.state = { dragging: false }
    this.pointerId = null
  }

  clamp = (raw) => {
    const { min, max, step } = this.props
    const value = Math.min(max, Math.max(min, raw))
    const snapped = step ? Math.round(value / step) * step : value
    return Math.round(snapped * 1000) / 1000
  }

  handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()

    this.pointerId = event.pointerId
    this.startY = event.clientY
    this.startValue = this.props.value
    this.setState({ dragging: true })

    if (event.currentTarget.setPointerCapture) {
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }

  handlePointerMove = (event) => {
    if (!this.state.dragging || event.pointerId !== this.pointerId) return

    const { min, max, onChange } = this.props
    const sensitivity = event.shiftKey ? 0.2 : 1
    const delta = ((this.startY - event.clientY) / 200) * (max - min) * sensitivity
    onChange(this.clamp(this.startValue + delta))
  }

  handlePointerUp = (event) => {
    if (event.pointerId !== this.pointerId) return

    this.pointerId = null
    if (this.state.dragging) this.setState({ dragging: false })
  }

  handleLostPointerCapture = () => {
    this.pointerId = null
    if (this.state.dragging) this.setState({ dragging: false })
  }

  handleKeyDown = (event) => {
    const { min, max, step, value, onChange } = this.props
    const unit = step || (max - min) / 100
    const arrowStep = event.shiftKey ? unit / 10 : unit

    let next = null
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next = value + arrowStep
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next = value - arrowStep
    if (next === null) return

    event.preventDefault()
    onChange(this.clamp(next))
  }

  render() {
    const { label, value, min, max } = this.props
    const fraction = (value - min) / (max - min)
    const angle = -SWEEP / 2 + fraction * SWEEP

    return (
      <div className="Knob">
        <div
          className="Knob-dial"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          onPointerDown={this.handlePointerDown}
          onPointerMove={this.handlePointerMove}
          onPointerUp={this.handlePointerUp}
          onPointerCancel={this.handlePointerUp}
          onLostPointerCapture={this.handleLostPointerCapture}
          onKeyDown={this.handleKeyDown}
        >
          <div className="Knob-needle" style={{ transform: `rotate(${angle}deg)` }} />
        </div>
        <div className="Knob-label">{label}</div>
      </div>
    )
  }
}
