// Willowmere Garden — small procedural sounds.
// One job: short WebAudio blips for each action. No audio files, no
// network, and nothing here may throw: a silent game still plays.

let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

// One blip: a sine tone sliding from `from` Hz to `to` Hz.
function blip(g, from, to, seconds, volume) {
  if (g.muted) return;
  const ac = audioCtx();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), ac.currentTime + seconds);
    gain.gain.setValueAtTime(volume, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // Sound is garnish; never let it break the game.
  }
}

export function playSound(g, name) {
  if (!g || g.muted) return;
  if (name === 'plant') blip(g, 520, 340, 0.12, 0.10);
  else if (name === 'water') blip(g, 900, 500, 0.22, 0.07);
  else if (name === 'harvest') { blip(g, 660, 880, 0.12, 0.10); blip(g, 880, 1180, 0.16, 0.08); }
  else if (name === 'sell') { blip(g, 740, 740, 0.08, 0.10); blip(g, 990, 990, 0.12, 0.10); }
  else if (name === 'sleep') blip(g, 420, 220, 0.4, 0.08);
  else if (name === 'clear') blip(g, 300, 160, 0.12, 0.08);
  else if (name === 'click') blip(g, 700, 700, 0.05, 0.06);
}
