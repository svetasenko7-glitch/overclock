import React from 'react'

const SEGMENTS = 48

export default function LoadMeter({ value, hotFrom = 88 }) {
  const active = Math.round((value / 100) * SEGMENTS)
  const hot = value >= hotFrom

  return (
    <div className={hot ? 'Load Load--hot' : 'Load'}>
      <span className="Load-caption">LOAD</span>

      <div
        className="Load-track"
        role="meter"
        aria-label="Нагрузка"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
      >
        {Array.from({ length: SEGMENTS }, (_, index) => (
          <span key={index} className={index < active ? 'Load-segment is-on' : 'Load-segment'} />
        ))}
      </div>

      <span className="Load-value">{Math.round(value)}%</span>
      {hot && <span className="Load-warning">OVERCLOCK</span>}
    </div>
  )
}
