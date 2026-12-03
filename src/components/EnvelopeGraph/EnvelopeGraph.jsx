import React, { PureComponent } from 'react'
import './EnvelopeGraph.css'

export default class EnvelopeGraph extends PureComponent {
  render() {
    const { a, d, s, r } = this.props // Все значения от 0 до 100

    const width = 200
    const height = 80

    const x1 = 0
    const y1 = height

    const x2 = (a / 100) * 60
    const y2 = 0

    const x3 = x2 + (d / 100) * 60
    const y3 = height - (s / 100) * height

    const x4 = x3 + 20
    const y4 = y3


    const x5 = x4 + (r / 100) * 60
    const y5 = height

    const points = `${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4} ${x5},${y5}`

    return (
      <div className="EnvelopeGraph">
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <polyline points={points} fill="none" stroke="var(--border-color)" strokeWidth="1" />
          
          <circle cx={x1} cy={y1} r="4" fill="var(--border-color)" />
          <circle cx={x2} cy={y2} r="4" fill="var(--border-color)" />
          <circle cx={x3} cy={y3} r="4" fill="var(--border-color)" />
          <circle cx={x4} cy={y4} r="4" fill="var(--border-color)" />
          <circle cx={x5} cy={y5} r="4" fill="var(--border-color)" />
        </svg>
      </div>
    )
  }
}