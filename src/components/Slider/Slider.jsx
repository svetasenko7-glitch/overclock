import React, { PureComponent } from 'react'

export default class Slider extends PureComponent {
  handleChange = (event) => {
    this.props.onChange(Number(event.target.value))
  }

  render() {
    const { id, label, value, min, max, step, className } = this.props
    const percent = ((value - min) / (max - min)) * 100

    return (
      <div className={className ? `Slider ${className}` : 'Slider'}>
        <label className="Slider-label" htmlFor={id}>
          {label}
        </label>

        <div className="Slider-track">
          <div className="Slider-fill" style={{ width: `${percent}%` }} />

          <input
            id={id}
            className="Slider-input"
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={this.handleChange}
          />
        </div>
      </div>
    )
  }
}
