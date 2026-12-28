import React, { PureComponent } from 'react'

export default class ToggleButton extends PureComponent {
  render() {
    const { text, active, width, onClick } = this.props

    return (
      <button
        type="button"
        className={active ? 'ToggleButton active' : 'ToggleButton'}
        style={width ? { width: width } : undefined}
        onClick={onClick}
        onMouseDown={(event) => event.preventDefault()}
      >
        {text}
      </button>
    )
  }
}
