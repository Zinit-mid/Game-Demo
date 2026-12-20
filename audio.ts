let ctx: AudioContext, master: GainNode;
export function sound(volume: number) {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    let buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      v = buf.getChannelData(0);
    for (let i = 0; i < v.length; i++) v[i] = 0.042 * (Math.random() - 0.5);
    let rain = ctx.createBufferSource();
    rain.buffer = buf;
    rain.loop = true;
    rain.connect(master);
    rain.start();
  }
  master.gain.value = volume;
  ctx.resume();
}
export function mute() {
  ctx?.suspend();
}
export function tone(f = 220, len = 0.21, delay = 0) {
  if (!ctx) return;
  let o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + delay;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.68, t + len);
  g.gain.setValueAtTime(0.24, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + len);
}
export function knocks(count: number) {
  for (let i = 0; i < count; i++) tone(i === 3 ? 445 : 306, 0.17, i * 0.43);
}
