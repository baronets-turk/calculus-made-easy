{
Course.lesson({
  id: 'ch1', num: 1, label: 'I', chapter: '01', minutes: 5,
  part: 'Beginnings',
  title: 'To Deliver You from the Preliminary Terrors',
  summary: 'The two symbols that frighten everyone: $d$ means “a little bit of”, $\\int$ means “the sum of”.',
  blocks: [
    { type: 'orig', to: 'b6' },
    {
      type: 'widget',
      title: 'An hour cut into little bits',
      caption: 'Each bit is one $dt$. However finely you cut, adding all the bits back together, $\\int dt$, gives the whole hour. Point at a bit to see its size.',
      setup(el, api) {
        const steps = [1, 2, 4, 6, 12, 60, 360, 3600];
        let k = 4;
        const f = api.fig(el, (g, W, H, f) => {
          const n = steps[k];
          const x0 = 24, x1 = W - 24, y = H * 0.42, bh = Math.min(70, H * 0.3);
          const w = (x1 - x0) / n;
          const hovI = api.inRect(f.ptr, x0, y - 8, x1 - x0, bh + 8) ? Math.min(n - 1, Math.floor((f.ptr.x - x0) / w)) : -1;
          const gapPx = n <= 60 ? 1 : 0;
          for (let i = 0; i < n; i++) {
            g.fillStyle = i % 2 ? api.alpha(api.css('--x'), 0.22) : api.alpha(api.css('--x'), 0.34);
            g.fillRect(x0 + i * w + gapPx, y, Math.max(w - 2 * gapPx, 0.6), bh);
          }
          g.strokeStyle = api.css('--ink'); g.lineWidth = 1.5; g.strokeRect(x0, y, x1 - x0, bh);
          for (let i = 0; i < n; i++) {
            const lift = n <= 360 ? f.anim('b' + i, i === hovI ? 1 : 0) : (i === hovI ? 1 : 0);
            if (lift < 0.01) continue;
            const xx = x0 + i * w, grow = 8 * lift;
            g.fillStyle = api.css('--card'); g.fillRect(xx, y - grow, Math.max(w, 1), bh + grow);
            g.fillStyle = api.alpha(api.css('--dx'), 0.25 + 0.6 * lift);
            g.fillRect(xx, y - grow, Math.max(w, 1), bh + grow);
            g.strokeStyle = api.alpha(api.css('--dx'), lift); g.lineWidth = 1.5; g.strokeRect(xx, y - grow, Math.max(w, 1), bh + grow);
          }
          api.text(g, '0', x0, y + bh + 16, api.css('--mute'), 'center', 12);
          api.text(g, '1 hour', x1, y + bh + 16, api.css('--mute'), 'center', 12);
          const secs = 3600 / n;
          const size = secs >= 60 ? `${+(secs / 60).toFixed(2)} min` : `${+secs.toFixed(2)} s`;
          if (hovI >= 0) {
            const cx = x0 + (hovI + 0.5) * w;
            api.text(g, `bit ${hovI + 1} of ${n}:  dt = ${size}`, Math.max(90, Math.min(W - 90, cx)), y - 26, api.css('--dx'), 'center', 13, 600);
          }
          api.text(g, `${n} bit${n > 1 ? 's' : ''} × ${size} = 1 hour`, W / 2, y + bh + 44, api.css('--ink'), 'center', 15, 600);
        }, { height: 230 });
        const c = api.controls(el);
        c.slider({ label: 'Number of bits', min: 0, max: steps.length - 1, step: 1, value: k, format: v => steps[v].toLocaleString('en'), onInput: v => { k = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'end' },
    {
      type: 'quiz',
      q: 'What does $\\int dx$ mean?',
      options: [
        { text: 'The sum of all the little bits of $x$, which is the whole of $x$', why: '' },
        { text: '$d$ multiplied by $x$, then summed', why: '$d$ is not a number to multiply by. $dx$ is one symbol: a little bit of $x$.' },
        { text: 'A very small part of $x$', why: 'That is $dx$ alone. The long S in front means “add them all up”.' },
      ],
      answer: 0,
      explain: 'The long S is “the sum of”, and $dx$ is a little bit of $x$, so $\\int dx$ adds every little bit back into the whole.',
    },
  ],
});
}
