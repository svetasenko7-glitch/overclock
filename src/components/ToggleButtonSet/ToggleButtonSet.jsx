import React, { PureComponent } from 'react'
import ToggleButton from '../ToggleButton/ToggleButton.jsx'

export default class ToggleButtonSet extends PureComponent {
  render() {
    const { options, value, onChange } = this.props

    return (
      <div className="ToggleButtonSet">
        {options.map((option) => (
          <ToggleButton
            key={option.label}
            text={option.label}
            width={option.width}
            active={option.label === value}
            onClick={() => onChange(option.label)}
          />
        ))}
      </div>
    )
  }
}
