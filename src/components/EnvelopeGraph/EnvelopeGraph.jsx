import React from 'react'

const WIDTH = 456
const HEIGHT = 144
const LEFT = 41
const RIGHT = 407
const BOTTOM = 121
const TOP = 29
const USABLE = RIGHT - LEFT

const REF_ATTACK = 47
const REF_DECAY = 80
const REF_RELEASE = 34

const attackWidth = (value) => (value / REF_ATTACK) * 56
const decayWidth = (value) => (value / REF_DECAY) * 192
const releaseWidth = (value) => (value / REF_RELEASE) * 118

export default function EnvelopeGraph({ attack, decay, sustain, release, className }) {
  const a = attackWidth(attack)
  const d = decayWidth(decay)
  const r = releaseWidth(release)

  const rawTotal = a + d + r
  const scale = rawTotal > USABLE ? USABLE / rawTotal : 1

  const xPeak = LEFT + a * scale
  const xSustain = xPeak + d * scale
  const xEnd = xSustain + r * scale
  const ySustain = BOTTOM - (sustain / 100) * (BOTTOM - TOP)

  const points = [
    [LEFT, BOTTOM],
    [xPeak, TOP],
    [xSustain, ySustain],
    [xEnd, BOTTOM]
  ]

  return (
    <div className={className ? `EnvelopeGraph ${className}` : 'EnvelopeGraph'}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        <polyline
          points={points.map(([x, y]) => `${x},${y}`).join(' ')}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        {points.map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r="9.5" fill="var(--accent)" />
        ))}
      </svg>
    </div>
  )
}
