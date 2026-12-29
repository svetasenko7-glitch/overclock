import React, { PureComponent } from 'react'

const WHITE_LETTERS = ['A', 'W', 'S', 'E', 'D', 'F', 'T', 'G', 'Y', 'H', 'U', 'J', 'K', 'M', 'P', 'O', 'L']
const WHITE_NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6']

const BLACK_KEYS = [
  { boundary: 1, note: 'C#4', code: 'Digit1' },
  { boundary: 2, note: 'D#4', code: 'Digit2' },
  { boundary: 4, note: 'F#4', code: 'Digit3' },
  { boundary: 5, note: 'G#4', code: 'Digit4' },
  { boundary: 6, note: 'A#4', code: 'Digit5' },
  { boundary: 8, note: 'C#5', code: 'Digit6' },
  { boundary: 9, note: 'D#5', code: 'Digit7' },
  { boundary: 11, note: 'F#5', code: 'Digit8' },
  { boundary: 12, note: 'G#5', code: 'Digit9' },
  { boundary: 13, note: 'A#5', code: 'Digit0' },
  { boundary: 15, note: 'C#6', code: 'Minus' },
  { boundary: 16, note: 'D#6', code: 'Equal' }
]

const KEYBOARD_WIDTH = 1376
const KEY_GAP = 6
const BLACK_WIDTH = 32
const WHITE_WIDTH = (KEYBOARD_WIDTH - KEY_GAP * (WHITE_LETTERS.length - 1)) / WHITE_LETTERS.length

const MOBILE_ROWS = [
  { start: 0, end: 9 },
  { start: 9, end: 17 }
]

const boundaryOffset = (boundary) => {
  const left = boundary * (WHITE_WIDTH + KEY_GAP) - KEY_GAP / 2 - BLACK_WIDTH / 2
  return (left / KEYBOARD_WIDTH) * 100
}

export default class Keyboard extends PureComponent {
  constructor(props) {
    super(props)
    this.state = { pressed: [] }
    this.heldNotes = {}
  }

  componentDidMount() {
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('blur', this.releaseAll)
  }

  componentWillUnmount() {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('blur', this.releaseAll)
  }

  press = (note) => {
    if (this.state.pressed.includes(note)) return
    this.setState({ pressed: [...this.state.pressed, note] })
    this.props.onNoteOn(note)
  }

  release = (note) => {
    if (!this.state.pressed.includes(note)) return
    this.setState({ pressed: this.state.pressed.filter((item) => item !== note) })
  }

  releaseAll = () => {
    this.heldNotes = {}
    if (this.state.pressed.length) this.setState({ pressed: [] })
  }

  handleKeyDown = (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return

    let note = null
    const blackKey = BLACK_KEYS.find((key) => key.code === event.code)

    if (blackKey) {
      note = blackKey.note
    } else if (event.code.startsWith('Key')) {
      const index = WHITE_LETTERS.indexOf(event.code.slice(3))
      if (index === -1) return
      note = WHITE_NOTES[index]
    } else {
      return
    }

    if (this.heldNotes[event.code]) return

    event.preventDefault()
    this.heldNotes[event.code] = note
    this.press(note)
  }

  handleKeyUp = (event) => {
    const note = this.heldNotes[event.code]
    if (!note) return

    delete this.heldNotes[event.code]
    this.release(note)
  }

  renderKey = (note, letter, isBlack, style) => {
    const active = this.state.pressed.includes(note)
    const classes = ['Key', isBlack ? 'Key--black' : 'Key--white']
    if (active) classes.push('active')

    return (
      <div
        key={note + (letter || '')}
        className={classes.join(' ')}
        style={style}
        role="button"
        tabIndex={-1}
        aria-label={note}
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return
          event.preventDefault()
          event.currentTarget.setPointerCapture?.(event.pointerId)
          this.press(note)
        }}
        onPointerUp={() => this.release(note)}
        onPointerCancel={() => this.release(note)}
      >
        {letter && <span className="Key-label">{letter}</span>}
      </div>
    )
  }

  render() {
    return (
      <>
        <div className="Keyboard Keyboard--desktop">
          {WHITE_NOTES.map((note, index) => this.renderKey(note, WHITE_LETTERS[index], false))}
          {BLACK_KEYS.map((key) =>
            this.renderKey(key.note, null, true, { left: `${boundaryOffset(key.boundary)}%` })
          )}
        </div>

        <div className="Keyboard Keyboard--mobile">
          {MOBILE_ROWS.map((row, rowIndex) => {
            const count = row.end - row.start

            return (
              <div
                className="Keyboard-row"
                key={rowIndex}
                style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
              >
                {WHITE_NOTES.slice(row.start, row.end).map((note, index) =>
                  this.renderKey(note, WHITE_LETTERS[row.start + index], false)
                )}
                {BLACK_KEYS.filter(
                  (key) => key.boundary > row.start && key.boundary < row.end
                ).map((key) =>
                  this.renderKey(key.note, null, true, {
                    left: `${((key.boundary - row.start) / count) * 100}%`,
                    transform: 'translateX(-50%)'
                  })
                )}
              </div>
            )
          })}
        </div>
      </>
    )
  }
}
