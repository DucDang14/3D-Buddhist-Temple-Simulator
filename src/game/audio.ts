// Original synthesized ambience and bell; no external recordings are bundled.
let context: AudioContext | null = null, master: GainNode | null = null, bed: GainNode | null = null;
export async function startAudio() {
  if (!context) {
    context = new AudioContext(); master = context.createGain(); master.gain.value = .25; master.connect(context.destination);
    bed = context.createGain(); bed.gain.value = .07; bed.connect(master);
    const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate), data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) { last = (last + (Math.random() * 2 - 1) * .02) / 1.02; data[i] = last * 3; }
    const wind = context.createBufferSource(); wind.buffer = buffer; wind.loop = true;
    const filter = context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 650;
    wind.connect(filter); filter.connect(bed); wind.start();
  }
  await context.resume();
}
export function setAudio(volume: number, muted: boolean, background: boolean) {
  if (!context || !master || !bed) return;
  master.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, .15);
  bed.gain.setTargetAtTime(background ? .16 : 0, context.currentTime, .4);
}
export function ringBell() {
  if (!context || !master || context.state !== 'running') return;
  [174, 352, 489, 713, 1030].forEach((frequency, i) => {
    const oscillator = context!.createOscillator(), envelope = context!.createGain(), now = context!.currentTime;
    oscillator.frequency.value = frequency; envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.exponentialRampToValueAtTime(.22 / (i + 1), now + .015);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + 10 - i);
    oscillator.connect(envelope); envelope.connect(master!); oscillator.start(now); oscillator.stop(now + 11);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
  });
}
