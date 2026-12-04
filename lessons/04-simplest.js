{
const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
const supNum = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || c).join('');

Course.lesson({
  id: 'ch4', num: 4, label: 'IV', chapter: '04', minutes: 25,
  part: 'Differentiating',
  title: 'Simplest Cases',
  summary: 'Grow $x$ by $dx$, throw away the tiny bits, and the rule appears: $x^n$ becomes $nx^{n-1}$.',
  blocks: [
    { type: 'orig', to: 'b14' },
    {
      type: 'widget',
      title: 'Thompson\'s numbers, with $dx$ as small as you like',
      caption: 'For $y = x^2$ the exact growth is $dy = 2x\\cdot dx + (dx)^2$. The orange digits are the $(dx)^2$ part that Thompson throws away. As $dx$ shrinks, it vanishes and $\\dfrac{dy}{dx}$ settles on $2x$.',
      setup(el, api) {
        let x = 100;
        const box = api.h('div', 'num-table');
        el.append(box);
        const fmt = (v, d) => v.toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d });
        const paint = () => {
          const rows = [1, 0.1, 0.01, 0.001].map(dx => {
            const d = Math.max(0, Math.round(-Math.log10(dx)) * 2 + (x % 1 ? 2 : 0));
            const big = (x + dx) * (x + dx), main = x * x + 2 * x * dx;
            const full = fmt(big, d), head = fmt(main, d);
            let k = 0; while (k < full.length && full[k] === head[k]) k++;
            return `<tr><td>${api.tex('dx = ' + dx)}</td><td class="mono">${full.slice(0, k)}<span class="tiny">${full.slice(k)}</span></td><td class="mono">${fmt(big - x * x, d)}</td><td class="mono"><b>${fmt((big - x * x) / dx, Math.max(0, d - 1))}</b></td></tr>`;
          }).join('');
          box.innerHTML = `<table><thead><tr><th></th><th>${api.tex('(x+dx)^2')}</th><th>${api.tex('dy')}</th><th>${api.tex('\\dfrac{dy}{dx}')}</th></tr></thead><tbody>${rows}</tbody></table><div class="num-foot">${api.tex('2x = ' + 2 * x)}</div>`;
        };
        paint();
        const c = api.controls(el);
        c.seg({ label: '$x$', options: [[100, '100'], [7, '7'], [0.5, '0.5']], value: 100, onChange: v => { x = v; paint(); } });
      },
    },
    { type: 'orig', to: 'b19' },
    {
      type: 'widget',
      colors: false,
      title: 'The cube that grows by $dx$ each way',
      caption: 'The cube $x^3$ grows by three slabs $x^2\\cdot dx$ (orange), three rods $x\\,(dx)^2$ (violet) and one tiny cube $(dx)^3$ (green). Pull the pieces apart, and point at one to see its size. Make $dx$ small and only the slabs are left worth counting.',
      setup(el, api) {
        let r = 0.25, apart = 0;
        let apartT = 0.6;
        const f = api.fig(el, (g, W, H, f) => {
          apart = f.anim('apart', apartT);
          const c30 = Math.cos(Math.PI / 6), s30 = 0.5;
          const ext = 1 + 0.4 + 0.35 * 0.6;
          const S = Math.min((H - 30) / (2 * ext), (W - 40) / (2 * ext * c30));
          const ox = W / 2, oy = H / 2;
          const P = (x, y, z) => [ox + (x - y) * c30 * S, oy + (x + y) * s30 * S - z * S];
          const d = r;
          const gap = apart * 0.35;
          const boxes = [
            { k: 'cube', b: [0, 0, 0, 1, 1, 1], col: '--x', a: 0.22 },
            { k: 'slab', b: [1, 0, 0, d, 1, 1], col: '--dx', a: 0.55, dir: [1, 0, 0] },
            { k: 'slab', b: [0, 1, 0, 1, d, 1], col: '--dx', a: 0.55, dir: [0, 1, 0] },
            { k: 'slab', b: [0, 0, 1, 1, 1, d], col: '--dx', a: 0.55, dir: [0, 0, 1] },
            { k: 'rod', b: [1, 1, 0, d, d, 1], col: '--y', a: 0.7, dir: [1, 1, 0] },
            { k: 'rod', b: [1, 0, 1, d, 1, d], col: '--y', a: 0.7, dir: [1, 0, 1] },
            { k: 'rod', b: [0, 1, 1, 1, d, d], col: '--y', a: 0.7, dir: [0, 1, 1] },
            { k: 'tiny', b: [1, 1, 1, d, d, d], col: '--dy', a: 0.85, dir: [1, 1, 1] },
          ];
          const faces = bx => {
            const [x0, y0, z0, w, l, h] = bx;
            const x1 = x0 + w, y1 = y0 + l, z1 = z0 + h;
            return [
              [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
              [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)],
              [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)],
            ];
          };
          const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
          const placed = boxes.map((bx, i) => {
            const dir = bx.dir || [0, 0, 0];
            const b = bx.b.slice();
            b[0] += dir[0] * gap; b[1] += dir[1] * gap; b[2] += dir[2] * gap;
            return { ...bx, i, b, fs: faces(b), depth: b[0] + b[1] + b[2] };
          });
          let hov = -1;
          if (f.ptr.in) for (const p of [...placed].sort((a, b) => b.depth - a.depth)) { if (p.fs.some(fc => inPoly([f.ptr.x, f.ptr.y], fc))) { hov = p.i; break; } }
          const hovKind = hov >= 0 ? placed[hov].k : null;
          placed.sort((a, b) => a.depth - b.depth).forEach(p => {
            const lift = f.anim('h' + p.i, hovKind === p.k ? 1 : 0);
            const col = api.css(p.col);
            const shades = [1, 0.78, 0.6];
            p.fs.forEach((fc, j) => {
              g.beginPath(); fc.forEach((pt, q) => q ? g.lineTo(pt[0], pt[1] - 3 * lift) : g.moveTo(pt[0], pt[1] - 3 * lift)); g.closePath();
              g.fillStyle = api.css('--card'); g.fill();
              g.fillStyle = api.alpha(col, Math.min(1, (p.a + 0.25 * lift) * shades[j] + 0.08));
              g.fill();
              g.strokeStyle = api.alpha(api.css('--ink'), 0.55); g.lineWidth = 1; g.stroke();
            });
          });
          const info = { cube: ['x^3', 1, 1], slab: ['x^2\\cdot dx', r, 3], rod: ['x\\,(dx)^2', r * r, 3], tiny: ['(dx)^3', r * r * r, 1] };
          const v = n => n < 0.001 ? n.toExponential(2) : +n.toFixed(5);
          readout.innerHTML = (hovKind ? `${info[hovKind][2] > 1 ? 'each ' : ''}${api.tex(info[hovKind][0])} = <b>${v(info[hovKind][1])}</b> of ${api.tex('x^3')}${info[hovKind][2] > 1 ? `, ${info[hovKind][2]} of them` : ''}<br>` : '') +
            `slabs ${api.tex('3x^2\\cdot dx')} = ${v(3 * r)}, &nbsp; rods ${api.tex('3x(dx)^2')} = ${v(3 * r * r)}, &nbsp; tiny cube ${api.tex('(dx)^3')} = ${v(r * r * r)} &nbsp;(of ${api.tex('x^3')})`;
        }, { height: 380 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: '$dx$ compared with $x$', min: 0.02, max: 0.4, step: 0.01, value: r, format: v => `${Math.round(v * 100)}%`, onInput: v => { r = v; f.redraw(); } });
        c.seg({ options: [[0.6, 'Pulled apart'], [0, 'Together']], value: 0.6, onChange: v => { apartT = v; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'cube10',
      q: 'Let $y = x^3$ with $x = 10$ and $dx = 0.1$. Throw away the small quantities of the second and third orders. What is $dy$?',
      answer: 30,
      hint: 'What is left is $dy = 3x^2\\cdot dx$.',
      explain: '$3 \\times 100 \\times 0.1 = 30$. The exact growth is $10.1^3 - 1000 = 30.301$; the $0.301$ is the rods and the tiny cube.',
    },
    { type: 'orig', to: 'b24' },
    {
      type: 'widget',
      title: '$(x + dx)^n$, term by term',
      caption: 'Each bar is one term of $(x+dx)^n$ multiplied out, here with $x = 1$, drawn on a scale where each step is ten times smaller. Shrink $dx$: every term after the second sinks out of sight, and the second one, $n x^{n-1}\\,dx$, is all that is left of the growth.',
      setup(el, api) {
        let n = 4, r = 0.1;
        const f = api.fig(el, (g, W, H, f) => {
          const rows = n + 1, top = 14, rowH = (H - top - 26) / rows;
          const lx = 120, rx = W - 20, lo = -12;
          const toX = v => lx + (Math.max(lo, Math.log10(v)) - lo) / (1 - lo) * (rx - lx);
          for (let e = lo; e <= 1; e += 2) {
            const X = lx + (e - lo) / (1 - lo) * (rx - lx);
            api.line(g, [X, top - 4], [X, H - 22], api.css('--line'), 1);
            api.text(g, e === 0 ? '1' : `10${supNum(e).replace('-', '⁻')}`, X, H - 10, api.css('--mute'), 'center', 11, 400);
          }
          for (let k = 0; k <= n; k++) {
            const y = top + k * rowH;
            const coef = choose(n, k), v = coef * Math.pow(r, k);
            const bh = Math.min(22, rowH * 0.62);
            const w = toX(v) - lx;
            const hov = api.inRect(f.ptr, lx - 100, y + (rowH - bh) / 2 - 2, 100 + Math.max(w, 8), bh + 4);
            const lift = f.anim('k' + k, hov ? 1 : 0);
            const col = k === 0 ? api.css('--x') : k === 1 ? api.css('--dx') : api.css('--y');
            g.fillStyle = api.alpha(col, (k >= 2 ? 0.55 : 0.75) + 0.25 * lift);
            g.fillRect(lx, y + (rowH - bh) / 2 - 2 * lift, Math.max(0, w), bh);
            const label = (coef === 1 ? '' : coef) + (n - k > 0 ? 'x' + (n - k > 1 ? supNum(n - k) : '') : '') + (k > 0 ? (k === 1 ? '·dx' : `(dx)${supNum(k)}`) : '');
            api.text(g, label || '1', lx - 10, y + rowH / 2, hov ? api.css('--ink') : col, 'right', 13.5, 600);
            if (hov) api.text(g, v < 1e-4 ? v.toExponential(2) : String(+v.toFixed(6)), lx + Math.max(0, w) + 8, y + rowH / 2, api.css('--ink'), 'left', 12.5, 500);
          }
          const exact = (Math.pow(1 + r, n) - 1) / r;
          readout.innerHTML = `exact ${api.tex('\\dfrac{dy}{dx} = \\dfrac{(1+dx)^{' + n + '} - 1}{dx}')} = <b>${exact.toFixed(6)}</b> &nbsp; rule ${api.tex('nx^{n-1}')} = <b>${n}</b>`;
        }, { height: 300 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.seg({ label: '$n$', options: [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], value: n, onChange: v => { n = v; f.redraw(); } });
        c.slider({ label: '$dx$', min: 0, max: 3, step: 0.01, value: 1, format: v => `${+Math.pow(10, -v).toPrecision(2)}`, onInput: v => { r = Math.pow(10, -v); f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b40', key: { b32: 'The rule' } },
    {
      type: 'widget',
      title: 'The rule on a graph',
      caption: 'The amber line joins the point at $x$ to the point at $x + dx$ on the curve $y = x^n$. Its slope is $\\dfrac{dy}{dx}$ for that $dx$. Shrink $dx$ and the amber line turns into the dashed tangent, whose slope is $nx^{n-1}$, also for negative and fractional $n$. Drag the blue point along the curve and the orange one to change $dx$, or point anywhere on the curve to see the slope there.',
      setup(el, api) {
        let n = 2, x0 = 1, dxs = 0.5;
        const pw = (x, p) => Math.pow(x, p);
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 2.6], y: [-0.4, 5], pad: { l: 40, r: 14, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          P.curve(g, x => pw(x, n), api.css('--ink'), 2.5, 0.01, 2.6);
          const y0 = pw(x0, n), x1 = x0 + dxs, y1 = pw(x1, n), sec = (y1 - y0) / dxs, tan = n * pw(x0, n - 1);
          const ext = 3;
          api.line(g, [P.X(x0 - ext), P.Y(y0 - ext * tan)], [P.X(x0 + ext), P.Y(y0 + ext * tan)], api.css('--mute'), 1.5, [6, 4]);
          api.line(g, [P.X(x0 - ext), P.Y(y0 - ext * sec)], [P.X(x0 + ext), P.Y(y0 + ext * sec)], api.css('--area'), 2.2);
          api.line(g, [P.X(x0), P.Y(y0)], [P.X(x1), P.Y(y0)], api.css('--dx'), 2.4);
          api.line(g, [P.X(x1), P.Y(y0)], [P.X(x1), P.Y(y1)], api.css('--dy'), 2.4);
          if (dxs > 0.12) {
            api.label(g, 'dx', (P.X(x0) + P.X(x1)) / 2, P.Y(y0) + 14, api.css('--dx'), 'center', 14);
            api.label(g, 'dy', P.X(x1) + 16, (P.Y(y0) + P.Y(y1)) / 2, api.css('--dy'), 'center', 14);
          }
          if (P.inside(f.ptr) && !f.dragging && !f.nearHandle) {
            const hx = Math.max(0.05, P.iX(f.ptr.x)), hy = pw(hx, n), ht = n * pw(hx, n - 1);
            const a = f.anim('ghost', 1);
            g.globalAlpha = 0.65 * a;
            api.line(g, [P.X(hx - 0.35), P.Y(hy - 0.35 * ht)], [P.X(hx + 0.35), P.Y(hy + 0.35 * ht)], api.css('--mute'), 1.6);
            api.circle(g, [P.X(hx), P.Y(hy)], 4, null, api.css('--mute'));
            g.globalAlpha = 1;
            api.text(g, `slope ${ht.toFixed(2)}`, P.X(hx), P.Y(hy) - 16, api.css('--mute'), 'center', 12);
          } else f.anim('ghost', 0);
          g.restore();
          const K0 = [P.X(x0), P.Y(y0)], K1 = [P.X(x1), P.Y(y1)];
          const hot0 = f.anim('k0', f.active === 'x' || (!f.dragging && api.near(f.ptr, K0[0], K0[1], 20)) ? 1 : 0);
          const hot1 = f.anim('k1', f.active === 'dx' || (!f.dragging && api.near(f.ptr, K1[0], K1[1], 20)) ? 1 : 0);
          api.knob(g, K1, api.css('--dx'), hot1);
          api.knob(g, K0, api.css('--x'), hot0);
          f.P = P; f.K0 = K0; f.K1 = K1;
          readout.innerHTML = `${api.tex('y = x^{' + n + '}')} at ${api.tex('x = ' + x0.toFixed(2))}, ${api.tex('dx = ' + +dxs.toPrecision(2))}: &nbsp; slope of the amber line ${api.tex('\\dfrac{dy}{dx}')} = <b>${sec.toFixed(4)}</b> &nbsp;&nbsp; rule ${api.tex('nx^{n-1}')} = <b>${tan.toFixed(4)}</b>`;
        }, { height: 340 });
        const readout = api.readout(el);
        let sl;
        api.drag(f, () => f.P ? [
          { x: f.K0[0], y: f.K0[1], set: px => { f.active = 'x'; x0 = Math.max(0.15, Math.min(2.2, f.P.iX(px))); } },
          { x: f.K1[0], y: f.K1[1], set: px => { f.active = 'dx'; dxs = Math.max(0.001, Math.min(1, f.P.iX(px) - x0)); sl.set(-Math.log10(dxs)); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        c.slider({ label: 'Power $n$', min: -2, max: 4, step: 0.5, value: n, format: v => v === 0.5 ? '½' : v === -0.5 ? '−½' : String(v).replace('-', '−'), onInput: v => { n = v; f.redraw(); } });
        sl = c.slider({ label: '$dx$', min: 0, max: 3, step: 0.01, value: -Math.log10(dxs), format: v => `${+Math.pow(10, -v).toPrecision(2)}`, onInput: v => { dxs = Math.pow(10, -v); f.redraw(); } });
      },
    },
    {
      type: 'exercises', set: 'I',
      items: {
        1: { answer: '13x^12' },
        2: { answer: '-3/2 x^(-5/2)' },
        3: { answer: '2a x^(2a-1)' },
        4: { answer: '2.4 t^1.4', placeholder: 'du/dt = …' },
        5: { answer: '1/3 u^(-2/3)', placeholder: 'dz/du = …', hint: 'Write the root as a power first: $\\sqrt[3]{u} = u^{1/3}$.' },
        6: { answer: '-5/3 x^(-8/3)', hint: '$\\sqrt[3]{x^{-5}} = x^{-5/3}$.' },
        7: { answer: '-8/5 x^(-13/5)', hint: '$\\sqrt[5]{\\dfrac{1}{x^8}} = x^{-8/5}$.' },
        8: { answer: '2a x^(a-1)', hint: 'The $2$ is a constant multiplier: it simply stays in front.' },
        9: { answer: '3/q x^((3-q)/q)', hint: '$\\sqrt[q]{x^3} = x^{3/q}$.' },
        10: { answer: '-m/n x^(-(m+n)/n)', hint: '$\\sqrt[n]{\\dfrac{1}{x^m}} = x^{-m/n}$.' },
      },
    },
    {
      type: 'quiz',
      q: 'Thompson found the rule from $(x + dx)^n$. Which term of that expansion gives $\\dfrac{dy}{dx} = nx^{n-1}$?',
      options: [
        { text: '$nx^{n-1}\\,dx$, the second term', why: '' },
        { text: '$x^n$, the first term', why: 'That is the original $y$; it is subtracted away.' },
        { text: 'All the terms with $(dx)^2$ and higher', why: 'Those are the small quantities of higher orders that are thrown away.' },
      ],
      answer: 0,
      explain: 'Subtract $y = x^n$, drop the higher powers of $dx$, and only $dy = nx^{n-1}\\,dx$ is left. Divide by $dx$.',
    },
  ],
});
}
