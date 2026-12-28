function getRectWithoutBorder(element) {
  const rect = element.getBoundingClientRect()

  const top = rect.top + element.clientTop
  const left = rect.left + element.clientLeft

  const width = element.clientWidth
  const height = element.clientHeight

  return {
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function once(bar, length) {
  return Math.max(0, Math.min(bar / length, 1))
}

function pingPong(bar, length) {
  const position = (Math.max(0, bar) / length) % 1

  return position < 0.5 ? position * 2 : 2 - position * 2
}

function mix(from, to, progress) {
  return from + (to - from) * progress
}

function easeOutCirc(x) {
  return Math.sqrt(1 - (x - 1) ** 2)
}

function easeInOutSine(x) {
  return (1 - Math.cos(Math.PI * x)) / 2
}

export {
  getRectWithoutBorder,
  clamp,
  once,
  pingPong,
  mix,
  easeOutCirc,
  easeInOutSine
}
