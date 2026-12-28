import React, { PureComponent } from 'react'

import Button from '../Button/Button.jsx'
import Slider from '../Slider/Slider.jsx'

export default class Header extends PureComponent {
  render() {
    const {
      masterVolume,
      isPlaying,
      boost,
      surge,
      onVolume,
      onPlayToggle,
      onBoost,
      onSurge
    } = this.props

    return (
      <header className="Header">
        <span className="Header-logo" role="img" aria-label="OVERCLOCK" />
        <span className="Header-divider Header-divider--1" />

        <Slider
          className="Volume"
          id="master-volume"
          label={`VOLUME: ${masterVolume}%`}
          value={masterVolume}
          min={0}
          max={100}
          step={1}
          onChange={onVolume}
        />

        <span className="Header-divider Header-divider--2" />

        <Button
          className="Button--play"
          variant={isPlaying ? 'primary' : 'outline'}
          text={isPlaying ? 'PAUSE' : 'PLAY'}
          onClick={onPlayToggle}
        />

        <div className="Switches">
          <Button
            className="Button--small"
            variant={boost ? 'primary' : 'outline'}
            text="BOOST"
            onClick={onBoost}
          />
          <Button
            className="Button--small"
            variant={surge ? 'primary' : 'outline'}
            text="SURGE"
            onClick={onSurge}
          />
        </div>
      </header>
    )
  }
}
