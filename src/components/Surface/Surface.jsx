import React, { PureComponent } from 'react'
import { getRectWithoutBorder } from '../../javascript/utilities.js'

const clampPercent = (value) => Math.min(100, Math.max(0, value))

export default class Surface extends PureComponent {
  constructor(props) {
    super(props)
    this.state = { dragging: false }
    this.pointerId = null
    this.root = React.createRef()
  }

  handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()

    this.pointerId = event.pointerId
    this.setState({ dragging: true })
    this.updatePosition(event)

    if (event.currentTarget.setPointerCapture) {
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }

  handlePointerMove = (event) => {
    if (!this.state.dragging || event.pointerId !== this.pointerId) return
    this.updatePosition(event)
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

  updatePosition = (event) => {
    const rect = getRectWithoutBorder(this.root.current)
    const x = clampPercent(((event.clientX - rect.left) / rect.width) * 100)
    const y = clampPercent(((event.clientY - rect.top) / rect.height) * 100)

    this.props.onChange(this.props.name, [Math.round(x), Math.round(y)])
  }

  render() {
    const { position, className } = this.props
    const [x, y] = position

    return (
      <div
        className={className ? `Surface ${className}` : 'Surface'}
        ref={this.root}
        onPointerDown={this.handlePointerDown}
        onPointerMove={this.handlePointerMove}
        onPointerUp={this.handlePointerUp}
        onPointerCancel={this.handlePointerUp}
        onLostPointerCapture={this.handleLostPointerCapture}
      >
        <div className="Surface-line-v" style={{ left: `${x}%` }} />
        <div className="Surface-line-h" style={{ top: `${y}%` }} />
        <div className="Surface-thumb" style={{ left: `${x}%`, top: `${y}%` }} />
      </div>
    )
  }
}
