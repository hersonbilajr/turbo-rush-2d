let sound,
  engine,
  gain,
  then = performance.now(),
  bank = 0;
const music = new Audio("assets/rush.mp3");
music.loop = true;
music.volume = 0;
function wake() {
  if (!sound && window.AudioContext) {
    sound = new AudioContext();
    engine = sound.createOscillator();
    gain = sound.createGain();
    gain.gain.value = 0;
    engine.type = "triangle";
    engine.connect(gain).connect(sound.destination);
    engine.start();
  }
  if (sound?.state === "suspended") sound.resume().catch(() => {});
  if (music.paused) music.play().catch(() => {});
}
function tone(f, t) {
  if (!sound || muted) return;
  let o = sound.createOscillator(),
    g = sound.createGain();
  o.frequency.value = f;
  g.gain.value = opt.volume * 0.0012;
  g.gain.exponentialRampToValueAtTime(0.0001, sound.currentTime + t);
  o.connect(g).connect(sound.destination);
  o.start();
  o.stop(sound.currentTime + t);
}
document.addEventListener("click", () => {
  wake();
  tone(600, 0.07);
});
function frame(now) {
  let dt = Math.min(0.1, (now - then) / 1000);
  then = now;
  poll();
  if (mode === "run") {
    bank += dt;
    while (bank >= 1 / 120 && mode === "run") {
      tick(1 / 120);
      bank -= 1 / 120;
    }
    draw();
  }
  music.volume = mode === "run" && !muted ? opt.music / 100 : 0;
  if (sound) {
    gain.gain.value = mode === "run" && !muted ? opt.volume * 0.0009 : 0;
    engine.frequency.value = 54 + Math.abs(cars[0]?.v || 0) * 0.31;
  }
  requestAnimationFrame(frame);
}
window.onresize = resize;
render();
requestAnimationFrame(frame);
