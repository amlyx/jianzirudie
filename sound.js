const Snd = (() => {
  let enabled = true, ctx, room, output, grain, stroke, phrase;
  const voices = new Set();
  const level = (parent, value = 1) => {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(parent);
    return g;
  };
  function place(parent, x) {
    if (!ctx.createStereoPanner) return parent;
    const p = ctx.createStereoPanner();
    p.pan.value = x;
    p.connect(parent);
    return p;
  }
  function sound(src, t, duration, offset) {
    voices.add(src);
    src.onended = () => voices.delete(src);
    if (offset === undefined) src.start(t);
    else src.start(t, offset);
    src.stop(t + duration);
  }
  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        output = level(ctx.destination);
        room = level(output);
        const rate = ctx.sampleRate;
        grain = ctx.createBuffer(1, rate * 2, rate);
        const a = grain.getChannelData(0);
        let friction = 1;
        for (let i = 0; i < a.length; i++) {
          if (!(i % 83)) friction = .6 + .65 * Math.random();
          a[i] = (Math.random() * 2 - 1) * friction;
        }
        // A small room with soft, progressively darker reflections.
        if (ctx.createConvolver) {
          const ir = ctx.createBuffer(2, Math.floor(1.45 * rate), rate);
          for (let c = 0; c < 2; c++) {
            const b = ir.getChannelData(c);
            let s = 0;
            for (let i = Math.floor(rate * .022); i < b.length; i++) {
              const f = i / rate;
              s += (Math.random() * 2 - 1 - s) * .64 / (1 + f * 6);
              b[i] = s * Math.exp(-4.6 * f);
            }
          }
          const echo = ctx.createConvolver();
          echo.buffer = ir;
          room.connect(echo);
          echo.connect(level(output, .24));
        }
      }
      if (ctx.state !== 'running') {
        const p = ctx.resume();
        if (p) p.catch(() => {});
      }
    } catch (_) { enabled = false; }
  }
  function stopDraw() {
    if (!stroke) return;
    const t = ctx.currentTime;
    stroke.amp.cancelScheduledValues(t);
    stroke.amp.setTargetAtTime(0, t, .014);
    stroke.src.stop(t + .08);
    stroke = null;
  }
  function toggle() {
    enabled = !enabled;
    if (enabled) unlock();
    if (ctx && output) {
      const t = ctx.currentTime;
      output.gain.setTargetAtTime(+enabled, t, .006);
      if (!enabled) {
        stopDraw();
        for (const v of voices) v.stop(t + .032);
        phrase = null;
      }
    }
    return enabled;
  }
  function draw(x, y, speed) {
    if (!enabled || !ctx) return;
    const t = ctx.currentTime;
    if (!stroke || t >= stroke.until) {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
      const p = place(room, 0), g = level(p, 0);
      src.buffer = grain;
      src.loop = true;
      filter.type = 'bandpass';
      filter.Q.value = .88;
      src.connect(filter);
      filter.connect(g);
      src.start(t, Math.random());
      stroke = { src, p, amp: g.gain, freq: filter.frequency };
    }
    const { src, p, amp, freq } = stroke;
    const v = Math.sqrt(Math.min(1, Math.max(0, speed || 0)));
    if (p.pan) p.pan.setTargetAtTime((x - .5) * .94, t, .038);
    freq.setTargetAtTime(680 + (1 - y) * 1120 + v * 1880, t, .025);
    amp.cancelScheduledValues(t);
    amp.setTargetAtTime(.009 + v * .071, t, .018);
    amp.setTargetAtTime(0, t + .054, .033);
    // A missed pointer-up must never leave a sound running.
    src.stop(stroke.until = t + .32);
  }
  function play(type, variant = 0) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime, t = now + .009;
    const k = Math.abs(variant | 0) % 4;
    const bus = level(room);
    if (['start', 'reveal', 'read', 'fly', 'undo'].includes(type)) {
      if (phrase) phrase.gain.setTargetAtTime(0, now, .095);
      phrase = bus;
    }
    // A plucked string. Each partial rings down at its own rate.
    function note(at, step, volume, length = 1.6, pan = 0) {
      const f = 293.665 * 2 ** (step / 12), start = t + at;
      const dest = place(bus, pan);
      for (const [ratio, part, decay] of [[1,1,1],[1.004,.23,.78],[2.002,.36,.47],[3.008,.16,.3],[5.024,.056,.17]]) {
        const osc = ctx.createOscillator(), g = level(dest, 0);
        const d = length * decay, v = volume * part;
        osc.frequency.value = f * ratio;
        osc.connect(g);
        g.gain.setValueAtTime(0, start);
        g.gain.linearRampToValueAtTime(v, start + .006);
        g.gain.exponentialRampToValueAtTime(v * .22, start + d * .32);
        g.gain.exponentialRampToValueAtTime(.00001, start + d);
        sound(osc, start, d);
      }
    }
    function rustle(at, len, gain, from, to, pan, rise = .23) {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter();
      const g = level(place(bus, pan), 0), start = t + at;
      s.buffer = grain;
      b.type = 'bandpass';
      b.Q.value = .78;
      b.frequency.setValueAtTime(from, start);
      b.frequency.exponentialRampToValueAtTime(to, start + len);
      s.connect(b);
      b.connect(g);
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(gain, start + len * rise);
      g.gain.exponentialRampToValueAtTime(.00004, start + len);
      sound(s, start, len, Math.random());
    }
    function wing(at, strength, pan) {
      rustle(at, .17, .112 * strength, 380, 1620, pan, .36);
      rustle(at + .068, .118, .047 * strength, 2920, 630, -pan, .18);
    }
    const tip = [14, 16, 21, 19][k];
    switch (type) {
      case 'start':
        rustle(0, .39, .061, 520, 2780, -.19);
        note(.035, -5, .094, 1.8, -.21);
        note(.17, 2, .063, 1.6, .12);
        break;
      case 'ink':
        rustle(0, .11, .063, 1950, 480, -.08);
        note(0, [0, 7, 4, 9][k], .059, .78, k % 2 ? .22 : -.22);
        break;
      case 'fold':
      case 'unfold':
      case 'read': {
        const a = type === 'fold' ? 1 : -1;
        rustle(0, .38, .105, a > 0 ? 600 : 2810, a > 0 ? 3250 : 850, -.29 * a, .39);
        rustle(.114, .26, .058, 970, 350, .24 * a);
        for (let i = 0; i < 4; i++)
          rustle(.147 + i * .022 + Math.random() * .012, .057, .042, 3900, 1510, (.12 * i - .2) * a);
        note(.225, a > 0 ? -5 : 7, .068, 1.32, .2 * a);
        if (type === 'read') note(.42, 12, .047, 1.93, .15);
        break;
      }
      case 'reveal':
        wing(.015, .9, -.23);
        wing(.231, .75, .28);
        wing(.52, .54, -.34);
        note(.12, -12, .115, 3.48, -.18);
        note(.243, -5, .078, 2.83, .1);
        note(.45, 2, .092, 2.4, -.26);
        note(.82, 4, .075, 1.87, .12);
        note(1.03, 9, .086, 2.25, .27);
        note(1.67, 7, .081, 2.2, -.12);
        wing(2.06, .45, .38);
        note(2.26, tip, .053, 1.97, .36);
        note(2.68, 0, .074, 2.64, -.2);
        note(2.76, 12, .061, 2.62, .14);
        break;
      case 'fly':
        [0, .162, .34, .56, .85, 1.23].forEach((at,i) => wing(at, 1 - i * .15, .12 * i - .16));
        note(.025, 2, .086, 1.53, -.23);
        note(.18, 4, .078, 1.83, -.06);
        note(.345, 9, .074, 1.62, .08);
        note(.74, 12, .066, 2.14, .25);
        note(1.08, tip, .041, 2.26, .42);
        break;
      case 'save':
        note(0, 7, .065, .86, -.12);
        note(.102, 12, .048, 1.3, .12);
        break;
      case 'undo':
        rustle(0, .235, .076, 3100, 530, -.23);
        break;
    }
  }
  return { on: () => enabled, unlock, toggle, play, draw, stopDraw };
})();
