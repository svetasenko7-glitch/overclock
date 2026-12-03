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

export { getRectWithoutBorder }
