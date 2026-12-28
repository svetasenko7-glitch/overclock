let effectsStore = {}

function getEffectsStoreItem(key) {
  return effectsStore[key]
}

function updateEffectsStoreItem(key, value) {
  effectsStore[key] = value
}

export {
  getEffectsStoreItem,
  updateEffectsStoreItem
}
