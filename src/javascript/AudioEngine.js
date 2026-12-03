import * as Tone from 'tone'

export class AudioEngine {
  constructor() {
    this.masterVolume = new Tone.Volume(-6).toDestination()


    this.synth = new Tone.PolySynth(Tone.Synth)
    this.synth.volume.value = -8
    this.synth.connect(this.masterVolume) 

    this.noiseSynth = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0 }
    })
    this.noiseSynth.volume.value = -12
    this.noiseSynth.connect(this.masterVolume)

    this.metalSynth = new Tone.MetalSynth({
      frequency: 200,
      envelope: { attack: 0.001, decay: 0.1, release: 0.01 }
    })
    this.metalSynth.volume.value = -18
    this.metalSynth.connect(this.masterVolume)

    this.filter = new Tone.Filter(7200, 'lowpass')

    this.currentSequence = [
      { track: 'CORE', steps: Array(8).fill(false) },
      { track: 'PULSE', steps: Array(8).fill(false) },
      { track: 'FLUX', steps: Array(8).fill(false) }
    ]

    this.sequence = new Tone.Sequence((time, step) => {
      if (this.currentSequence[0].steps[step]) {
        const notes = ['C4', 'E4', 'G4', 'B4', 'C5', 'B4', 'G4', 'E4']
        this.synth.triggerAttackRelease(notes[step], '16n', time)
      }
      if (this.currentSequence[1].steps[step]) {
        this.noiseSynth.triggerAttackRelease('16n', time)
      }
      if (this.currentSequence[2].steps[step]) {
        this.metalSynth.triggerAttackRelease('16n', time)
      }
    }, [0, 1, 2, 3, 4, 5, 6, 7], '8n')
    
  }

  async start() {
    await Tone.start()
  }


  updateSequence(newSequence) {
    this.currentSequence = newSequence
  }


  togglePlay(isPlaying) {
    if (isPlaying) {
      if (Tone.Transport.state !== 'started') {
        Tone.Transport.start()
        this.sequence.start(0) 
      }
    } else {
      Tone.Transport.pause()
    }
  }

   playNote(note) {
    this.synth.triggerAttackRelease(note, '8n')
  }

  setBPM(bpm) {
    Tone.Transport.bpm.value = bpm
  }

 
  setCoreWave(type) {
    this.synth.set({ oscillator: { type: type.toLowerCase() } })
  }
  setCoreDetune(value) {
    this.synth.set({ detune: value })
  }


  setFilterCutoff(value) {
    this.filter.frequency.value = value
  }
  setFilterResonance(value) {
    this.filter.Q.value = value
  }

  setFluxWet(value) {
    this.metalSynth.volume.value = -18 + (value * 10) 
  }
  setFluxAmount(value) {
    this.noiseSynth.volume.value = -12 + (value * 10)
  }
  setFluxFeedback(value) {
    this.synth.volume.value = -8 + (value * 10)
  }

  setMasterVolume(value) {
    const db = value === 0 ? -Infinity : Tone.gainToDb(value / 100)
    this.masterVolume.volume.value = db
  }

  panic() {
    this.synth.releaseAll()
    this.noiseSynth.triggerRelease()
    this.metalSynth.triggerRelease()
    Tone.Transport.stop()
  }
}

export const engine = new AudioEngine()
