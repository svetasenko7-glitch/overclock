import React, { PureComponent } from 'react'

export default class Button extends PureComponent {
  render() {
    const { text, onClick, variant, className } = this.props

    const classes = ['Button']
    if (variant === 'primary') classes.push('Button--primary')
    if (className) classes.push(className)

    return (
      <button
        type="button"
        className={classes.join(' ')}
        onClick={onClick}
        onMouseDown={(event) => event.preventDefault()}
      >
        {text}
      </button>
    )
  }
}
