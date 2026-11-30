// Petite musique d'ambiance générée en direct (aucun fichier audio).
// Les navigateurs mobiles exigent un toucher avant de jouer du son : on démarre au premier geste.
const N = (m) => 440 * Math.pow(2, (m - 69) / 12)

const STYLES = {
  kalimba: { bpm: 100, swing: 0.06,
    mel: [79,null,76,74, 76,null,71,null, 74,76,79,76, 74,null,null,null, 79,null,81,79, 76,74,76,null, 71,74,76,74, 71,null,67,null,
          76,null,74,76, 79,null,81,null, 83,81,79,null, 76,79,null,null, 81,79,76,74, 76,null,74,71, 74,null,null,71, 67,null,null,null],
    bass: [43,null,null,null,50,null,null,null, 40,null,null,null,47,null,null,null, 43,null,null,null,50,null,null,null, 38,null,null,null,45,null,50,null],
    perc: true, voice: 'kalimba' },
  piano: { bpm: 72, swing: 0,
    mel: [72,null,76,null, 79,null,76,null, 74,null,77,null, 81,null,77,null, 72,null,76,null, 79,null,84,null, 83,null,79,null, 74,null,null,null,
          69,null,72,null, 76,null,72,null, 77,null,81,null, 84,null,81,null, 79,null,76,null, 72,null,74,null, 72,null,null,null, null,null,null,null],
    bass: [48,null,null,null,null,null,null,null, 50,null,null,null,null,null,null,null, 52,null,null,null,null,null,null,null, 43,null,null,null,null,null,null,null],
    perc: false, voice: 'piano' },
  ukulele: { bpm: 116, swing: 0.08,
    mel: [72,74,76,null, 79,null,76,74, 72,null,69,null, 67,null,null,null, 72,74,76,null, 79,null,81,79, 76,null,74,null, 72,null,null,null,
          76,77,79,null, 81,null,79,77, 76,null,72,null, 74,null,null,null, 72,74,76,79, 81,79,76,74, 72,null,74,null, 72,null,null,null],
    bass: [48,null,55,null,48,null,55,null, 53,null,60,null,53,null,60,null, 48,null,55,null,48,null,55,null, 43,null,50,null,43,null,50,null],
    perc: true, voice: 'pluck' },
}

export function createMusic(styleName = 'kalimba') {
  const st = STYLES[styleName] || STYLES.kalimba
  let ctx, master, rev, noise, timer, playing = false, nextT = 0, step = 0
  const E8 = 60 / st.bpm / 2

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    master = ctx.createGain(); master.gain.value = 0
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination)
    const len = ctx.sampleRate * 1.4, ir = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) }
    rev = ctx.createConvolver(); rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = 0.22; rev.connect(rg); rg.connect(master)
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate)
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  }
  const out = (node, wet = 0.6) => { node.connect(master); const w = ctx.createGain(); w.gain.value = wet; node.connect(w); w.connect(rev) }
  function note(t, m, v) {
    const f = N(m), g = ctx.createGain()
    const dec = st.voice === 'piano' ? 2.2 : st.voice === 'pluck' ? 0.6 : 1.4
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + dec)
    const o1 = ctx.createOscillator(); o1.type = st.voice === 'pluck' ? 'triangle' : 'sine'; o1.frequency.value = f
    o1.connect(g)
    const o2 = ctx.createOscillator(); const g2 = ctx.createGain()
    o2.frequency.value = st.voice === 'kalimba' ? f * 5.4 : f * 2
    g2.gain.setValueAtTime(v * (st.voice === 'piano' ? 0.25 : 0.35), t); g2.gain.exponentialRampToValueAtTime(0.0005, t + (st.voice === 'piano' ? 0.8 : 0.12))
    o2.connect(g2); g2.connect(g)
    out(g, st.voice === 'piano' ? 1 : 0.8)
    o1.start(t); o2.start(t); o1.stop(t + dec + 0.1); o2.stop(t + 1)
  }
  function bassNote(t, m) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = st.voice === 'piano' ? 'sine' : 'triangle'; o.frequency.value = N(m)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + (st.voice === 'piano' ? 2.4 : 0.9))
    o.connect(g); out(g, 0.3); o.start(t); o.stop(t + 2.5)
  }
  function drum(t, low) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.setValueAtTime(low ? 150 : 240, t); o.frequency.exponentialRampToValueAtTime(low ? 60 : 120, t + 0.18)
    g.gain.setValueAtTime(low ? 0.4 : 0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
    o.connect(g); out(g, 0.15); o.start(t); o.stop(t + 0.3)
  }
  function shaker(t, v) {
    const s = ctx.createBufferSource(); s.buffer = noise
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09)
    s.connect(f); f.connect(g); out(g, 0.1); s.start(t); s.stop(t + 0.12)
  }
  function schedule() {
    while (nextT < ctx.currentTime + 0.25) {
      const i = step % st.mel.length, t = nextT
      if (st.mel[i]) note(t, st.mel[i], i % 8 === 0 ? 0.22 : 0.17)
      const b = st.bass[i % st.bass.length]; if (b) bassNote(t, b)
      if (st.perc) { const k = i % 8; if (k === 0 || k === 5) drum(t, true); if (k === 3 || k === 6) drum(t, false); shaker(t, i % 2 ? 0.045 : 0.025) }
      nextT += E8 * (i % 2 ? 1 - st.swing : 1 + st.swing); step++
    }
  }
  return {
    get playing() { return playing && ctx && ctx.state === 'running' },
    start() {
      if (!ctx) init()
      ctx.resume()
      if (playing) return
      playing = true; nextT = ctx.currentTime + 0.08
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
      master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.5)
      timer = setInterval(schedule, 60); schedule()
    },
    stop() {
      if (!playing) return; playing = false
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
      setTimeout(() => { if (!playing) clearInterval(timer) }, 700)
    },
    suspend() { ctx && ctx.suspend() },
    resume() { ctx && playing && ctx.resume() },
    destroy() { clearInterval(timer); ctx && ctx.close() },
  }
}
