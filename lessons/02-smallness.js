{
const frac = n => n >= 1e6 ? n.toExponential(0).replace('e+', ' × 10^') : n.toLocaleString('en');

Course.lesson({
  id: 'ch2', num: 2, label: 'II', chapter: '02', minutes: 12,
  part: 'Beginnings',
  title: 'On Different Degrees of Smallness',
  summary: 'A small part of a small part is so small it can be thrown away. That one idea runs the whole of calculus.',
  blocks: [
    { type: 'orig', to: 'b9' },
    {
      type: 'widget',
      title: 'A small part of a small part',
      caption: 'Each row zooms into the orange piece of the row above. The thin bar on the right of each row shows that piece at its true size compared with the whole.',
      setup(el, api) {
        const presets = {
          time: { f: 1 / 60, names: ['an hour', 'a minute', 'a second', 'a sixtieth of a second'] },
          pc: { f: 1 / 100, names: ['the whole', '1 per cent', '1 per cent of 1 per cent', '1 per cent of that'] },
          k: { f: 1 / 1000, names: ['£1000', '£1', 'a farthing, nearly', 'a thousandth of that'] },
        };
        let p = presets.time;
        const f = api.fig(el, (g, W, H, f) => {
          const rows = 3, top = 18, gap = (H - top - 10) / rows;
          const x0 = 18, wBar = Math.max(160, W - x0 - 190), bh = 22;
          for (let r = 0; r < rows; r++) {
            const y = top + r * gap;
            const hov = api.inRect(f.ptr, 0, y - 6, W, gap - 4);
            const lift = f.anim('r' + r, hov ? 1 : 0);
            const yy = y - 2 * lift;
            g.fillStyle = api.alpha(api.css('--x'), 0.18 + 0.08 * lift);
            g.fillRect(x0, yy + 18, wBar, bh);
            const pw = Math.max(2, wBar * p.f);
            g.fillStyle = api.alpha(api.css('--dx'), 0.75 + 0.25 * lift);
            g.fillRect(x0, yy + 18, pw, bh);
            g.strokeStyle = api.css('--ink'); g.lineWidth = 1; g.strokeRect(x0, yy + 18, wBar, bh);
            api.text(g, `${p.names[r]}`, x0, yy + 8, api.css('--ink'), 'left', 13, 600);
            api.text(g, `orange: ${p.names[r + 1]}`, x0 + wBar, yy + 8, api.css('--dx'), 'right', 12.5, 500);
            if (r < rows - 1) {
              g.strokeStyle = api.alpha(api.css('--dx'), 0.45); g.lineWidth = 1; g.setLineDash([3, 3]);
              g.beginPath(); g.moveTo(x0, yy + 18 + bh); g.lineTo(x0, top + (r + 1) * gap + 18);
              g.moveTo(x0 + pw, yy + 18 + bh); g.lineTo(x0 + wBar, top + (r + 1) * gap + 18); g.stroke(); g.setLineDash([]);
            }
            const order = r + 1, part = Math.pow(p.f, order);
            const tx = x0 + wBar + 22, tw = W - tx - 14;
            g.fillStyle = api.alpha(api.css('--x'), 0.18); g.fillRect(tx, yy + 18, tw, bh);
            g.fillStyle = api.css('--dx'); g.fillRect(tx, yy + 18, Math.max(tw * part, 0), bh);
            g.strokeStyle = api.css('--line'); g.strokeRect(tx, yy + 18, tw, bh);
            api.text(g, `1/${frac(Math.round(1 / part))} of the whole`, tx + tw / 2, yy + 18 + bh + 12, hov ? api.css('--ink') : api.css('--mute'), 'center', 12, hov ? 600 : 400);
            api.text(g, ['first', 'second', 'third'][r] + ' order', tx, yy + 8, api.css('--mute'), 'left', 12, 400);
          }
        }, { height: 270 });
        const c = api.controls(el);
        c.seg({ label: 'Call this fraction small', options: [['time', '1/60'], ['pc', '1/100'], ['k', '1/1000']], value: 'time', onChange: v => { p = presets[v]; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b10', notes: { b10: 'Thompson\'s “billion” is the old British one, a million millions, $10^{12}$. Today a billion means $10^9$, and $10^{12}$ is a trillion.' } },
    { type: 'orig', to: 'b15' },
    {
      type: 'widget',
      figs: ['f1', 'f2', 'f3'],
      title: 'The square that grows by $dx$ each way',
      caption: 'The square $x^2$ grows by two strips of $x \\cdot dx$ and one corner of $(dx)^2$. Make $dx$ smaller and the strips shrink like $dx$, but the corner shrinks like $dx$ times $dx$. Point at a piece to see its area.',
      setup(el, api) {
        let r = 1 / 5;
        const parts = {};
        const f = api.fig(el, (g, W, H, f) => {
          const wide = W > 560;
          const side = Math.min(wide ? W * 0.55 : W - 60, H - 50);
          const x = side / (1 + r), d = x * r;
          const ox = wide ? 40 : (W - side) / 2, oy = 24 + d;
          const hit = (k, X, Y, w, h) => { parts[k] = [X, Y, w, h]; return api.inRect(f.ptr, X - 3, Y - 3, w + 6, h + 6); };
          const hv = { sq: hit('sq', ox, oy, x, x), top: hit('top', ox, oy - d, x, d), right: hit('right', ox + x, oy, d, x), corner: hit('corner', ox + x, oy - d, d, d) };
          let which = hv.corner ? 'corner' : hv.top ? 'top' : hv.right ? 'right' : hv.sq ? 'sq' : null;
          const L = k => f.anim(k, which === k ? 1 : 0);
          const ls = L('sq'), lt = L('top'), lr = L('right'), lc = L('corner');
          g.fillStyle = api.alpha(api.css('--x'), 0.13 + 0.12 * ls); g.fillRect(ox, oy, x, x);
          g.fillStyle = api.alpha(api.css('--dx'), 0.45 + 0.4 * lt); g.fillRect(ox, oy - d - 4 * lt, x, d);
          g.fillStyle = api.alpha(api.css('--dx'), 0.45 + 0.4 * lr); g.fillRect(ox + x + 4 * lr, oy, d, x);
          g.fillStyle = api.alpha(api.css('--y'), 0.7 + 0.3 * lc); g.fillRect(ox + x + 4 * lc, oy - d - 4 * lc, d, d);
          g.strokeStyle = api.css('--ink'); g.lineWidth = 1.3;
          g.strokeRect(ox, oy, x, x); g.strokeRect(ox, oy - d - 4 * lt, x, d); g.strokeRect(ox + x + 4 * lr, oy, d, x); g.strokeRect(ox + x + 4 * lc, oy - d - 4 * lc, d, d);
          api.label(g, 'x²', ox + x / 2, oy + x / 2, api.css('--x'), 'center', 22);
          api.label(g, 'x', ox + x / 2, oy + x + 16, api.css('--mute'));
          api.label(g, 'x', ox - 14, oy + x / 2, api.css('--mute'));
          if (d > 10) { api.label(g, 'x·dx', ox + x / 2, oy - d / 2 - 4 * lt, api.css('--ink'), 'center', 14); }
          api.label(g, 'dx', ox + x + d / 2, oy + x + 16, api.css('--dx'), 'center', 14);
          const area = { sq: ['x^2', 1], top: ['x \\cdot dx', r], right: ['x \\cdot dx', r], corner: ['(dx)^2', r * r] };
          const info = which ? area[which] : null;
          if (wide) {
            const cx = ox + side + (W - ox - side) / 2, cy = H / 2, R = Math.min(90, (W - ox - side) / 2 - 16, H / 2 - 20);
            const z = Math.max(1, Math.min(60, 46 / Math.max(d, 0.01)));
            g.save(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = api.css('--card'); g.fill(); g.clip();
            const ccx = ox + x, ccy = oy;
            g.translate(cx, cy); g.scale(z, z); g.translate(-ccx - d / 2, -ccy + d / 2);
            g.fillStyle = api.alpha(api.css('--x'), 0.13); g.fillRect(ox, oy, x, x);
            g.fillStyle = api.alpha(api.css('--dx'), 0.55); g.fillRect(ox, oy - d, x, d); g.fillRect(ox + x, oy, d, x);
            g.fillStyle = api.alpha(api.css('--y'), 0.8); g.fillRect(ox + x, oy - d, d, d);
            g.lineWidth = 1.3 / z; g.strokeStyle = api.css('--ink'); g.strokeRect(ox, oy, x, x); g.strokeRect(ox + x, oy - d, d, d);
            g.restore();
            api.circle(g, [cx, cy], R, api.css('--line'), null, 1.5);
            api.text(g, `corner, magnified × ${Math.round(z)}`, cx, cy + R + 14, api.css('--mute'), 'center', 12);
            api.circle(g, [ox + x + d / 2, oy - d / 2], Math.max(6, d * 0.9), api.alpha(api.css('--y'), 0.6), null, 1);
          }
          readout.innerHTML = (info ? `${api.tex(info[0])} &nbsp;=&nbsp; <b>${info[1] < 0.001 ? info[1].toExponential(2) : +info[1].toFixed(5)}</b> of ${api.tex('x^2')}<br>` : '') +
            `${api.tex('dx = \\tfrac{1}{' + Math.round(1 / r) + '}\\,x')}: &nbsp; strips ${api.tex('2x\\cdot dx')} = ${+(2 * r).toFixed(5)} of ${api.tex('x^2')}, &nbsp; corner ${api.tex('(dx)^2')} = 1/${Math.round(1 / (r * r)).toLocaleString('en')} of ${api.tex('x^2')}`;
        }, { height: 340 });
        const readout = api.readout(el);
        const c = api.controls(el);
        const toS = v => Math.log10(1 / v), fromS = s => 1 / Math.pow(10, s);
        const sl = c.slider({ label: '$dx$ as a fraction of $x$', min: toS(1 / 2), max: 3, step: 0.01, value: toS(r), format: v => `1/${Math.round(1 / fromS(v))}`, onInput: v => { r = fromS(v); f.redraw(); } });
        c.seg({ options: [[5, 'Figure 2: 1/5'], [100, 'Figure 3: 1/100'], [1000, '1/1000']], value: 5, onChange: v => { r = 1 / v; sl.set(toS(r)); f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b18', skip: ['b16', 'b17'] },
    {
      type: 'check', id: 'corner50',
      q: 'Take $dx$ to be $\\frac{1}{50}$ of $x$. What fraction of $x^2$ is the corner $(dx)^2$?',
      answer: 1 / 2500,
      placeholder: 'e.g. 1/300',
      hint: 'The corner is $dx$ times $dx$: $\\frac{1}{50}$ of $\\frac{1}{50}$.',
      explain: 'The corner is $\\frac{1}{2500}$ of $x^2$, while the two strips are $\\frac{2}{50}$, a hundred times bigger.',
    },
    {
      type: 'check', id: 'exact101',
      q: 'Let $x = 100$ and $dx = 1$. By how much does $x^2$ grow, exactly? That is, what is $101^2 - 100^2$?',
      answer: 201,
      hint: 'It is the two strips, $2x \\cdot dx$, plus the corner, $(dx)^2$.',
      explain: 'The strips give $200$ and the corner gives $1$. Next to $10\\,000$, that $1$ hardly matters.',
    },
    { type: 'orig', to: 'end', skip: ['b19'] },
    {
      type: 'quiz',
      q: 'The square $x^2$ grows to $(x + dx)^2 = x^2 + 2x\\cdot dx + (dx)^2$. When $dx$ is very small, which part may we throw away?',
      options: [
        { text: '$(dx)^2$, the corner', why: '' },
        { text: '$2x \\cdot dx$, the two strips', why: 'The strips are small of the first order. They are exactly the growth we want to measure.' },
        { text: 'Both, since both are small', why: 'Throw away the strips too and nothing is left of the growth. Only the second-order part may go.' },
      ],
      answer: 0,
      explain: 'The corner is a small part of a small part: if $dx$ is $\\frac{1}{1000}$ of $x$, the corner is only $\\frac{1}{1\\,000\\,000}$ of $x^2$.',
    },
  ],
});
}
