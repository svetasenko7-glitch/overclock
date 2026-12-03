import React, { PureComponent } from 'react'

export default class Knob extends PureComponent {
  constructor(props) {
    super(props)
    this.state = {
      mouseDown: false,
      cursorY: 0,
      deg: this.calcDeg(props.value, props.min, props.max)
    }
  }

  componentDidMount() {
    window.addEventListener('mouseup', this.handleMouseUp)
    window.addEventListener('mousemove', this.handleMouseMove)
  }

  componentWillUnmount() {
    window.removeEventListener('mouseup', this.handleMouseUp)
    window.removeEventListener('mousemove', this.handleMouseMove)
  }

  componentDidUpdate(prevProps) {
    if (prevProps.value !== this.props.value) {
      this.setState({ deg: this.calcDeg(this.props.value, this.props.min, this.props.max) })
    }
  }

  calcDeg = (val, min, max) => {
    const range = max - min
    const percent = (val - min) / range
    return -135 + percent * 270
  }

  handleMouseDown = (e) => {
    e.preventDefault()
    this.setState({ mouseDown: true, cursorY: e.screenY })
  }

  handleMouseMove = (e) => {
    if (!this.state.mouseDown) return
    const { property, min, max, handleChange, value } = this.props
    const deltaY = this.state.cursorY - e.screenY
    
    if (deltaY !== 0) {
      const range = max - min
      let newValue = value + (deltaY / 200) * range
      
      if (newValue < min) newValue = min
      if (newValue > max) newValue = max
      
      newValue = Math.round(newValue * 100) / 100

      handleChange(property, newValue)
      this.setState({ cursorY: e.screenY })
    }
  }

  handleMouseUp = () => {
    this.setState({ mouseDown: false })
  }

  render() {
    const { name, value } = this.props
    const { deg } = this.state

    return (
      <div className="Knob">
        <div className="title">{name}</div>
        <div 
          className="wrapper" 
          onMouseDown={this.handleMouseDown}
        >
          {/* Вот этот блок будет поворачиваться */}
          <div className="indicator" style={{ transform: `rotate(${deg}deg)` }}></div>
        </div>
        <div className="value">{value}</div>
      </div>
    )
  }
}