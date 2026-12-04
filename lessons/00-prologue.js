{
Course.glossary({
  'farthing': 'The smallest British coin of Thompson\'s day: a quarter of a penny. There were 960 farthings in a pound.',
  'sovereign': 'A gold coin worth one pound (£1).',
  'shilling': 'One twentieth of a pound; a shilling was 12 pence. Old sums are written £ s d: “£271 13s 10d” is 271 pounds, 13 shillings and 10 pence, about £271.69.',
  'euclid i. 47': 'Proposition 47 of Book I of Euclid\'s <i>Elements</i>: the theorem of Pythagoras. In a right-angled triangle the square on the long side equals the sum of the squares on the other two: $c^2 = a^2 + b^2$.',
  'chronometer': 'A very accurate clock, made to keep time at sea for navigation.',
  'differential': 'A little bit of a quantity: $dx$ is a little bit of $x$, $dy$ a little bit of $y$. Read “dee-eks”, “dee-wy”.',
  'differential coefficient': 'Thompson\'s name for the ratio $\\dfrac{dy}{dx}$. It is now called the <b>derivative</b>.',
  'increment': 'The amount by which a quantity grows. If $x$ becomes $x + dx$, the increment is $dx$.',
  'binomial theorem': 'The rule for multiplying out $(a + b)^n$: $(a+b)^n = a^n + n\\,a^{n-1}b + \\frac{n(n-1)}{1\\cdot 2}a^{n-2}b^2 + \\dots$',
  'implicit function': 'A relation between $x$ and $y$ that is not solved for either one, such as $x^2 + y^2 = l^2$.',
  'explicit function': 'A relation solved for one quantity, such as $y = \\sqrt{l^2 - x^2}$: you put in $x$ and get $y$ straight away.',
  'dependent variable': 'The quantity whose value is worked out from the others: $y$ in $y = x^2$.',
  'independent variable': 'A quantity you may choose freely; the others depend on it: $x$ in $y = x^2$.',
  'constant': 'A quantity that stays fixed while others vary. Thompson writes constants with letters from the start of the alphabet: $a$, $b$, $c$.',
  'variable': 'A quantity that can grow or shrink. Thompson writes variables with letters from the end of the alphabet: $x$, $y$, $z$, $t$.',
  'integral': 'The sum of all the little bits: $\\int dx$ adds up every $dx$ and gives the whole of $x$.',
  'derivative': 'The modern name for the differential coefficient $\\dfrac{dy}{dx}$: how fast $y$ grows compared with $x$.',
  'second order of smallness': 'A small part of a small part: if $\\frac{1}{100}$ is small, then $\\frac{1}{100}$ of $\\frac{1}{100}$, which is $\\frac{1}{10\\,000}$, is small of the second order.',
});
Course.autoterm([
  ['farthing', 'farthing'], ['sovereign', 'sovereign'], [/shillings?/i, 'shilling'], ['chronometer', 'chronometer'],
  [/Euclid I\. 47/, 'euclid i. 47'], ['binomial theorem', 'binomial theorem'], ['differential coefficient', 'differential coefficient'],
  [/differentials/, 'differential'], [/\bincrement\b/, 'increment'], [/implicit functions/, 'implicit function'], [/explicit functions/, 'explicit function'],
  [/dependent variable/, 'dependent variable'], [/independent variables/, 'independent variable'],
  [/second order of smallness/, 'second order of smallness'],
]);

Course.hero = (el, api) => {
  const fn = x => 0.18 * x * x * x - 1.1 * x * x + 1.6 * x + 1.6;
  const dfn = x => 0.54 * x * x - 2.2 * x + 1.6;
  let px = 3.8;
  const ZOOM = 14;
  const f = api.fig(el, (g, W, H, f) => {
    const wide = W > 640;
    const plotW = wide ? W * 0.62 : W;
    const P = api.plot({ W: plotW, H }, { x: [-0.3, 5.3], y: [-0.2, 4.8], pad: { l: 40, r: 16, t: 16, b: 30 } });
    P.grid(g, { xl: 'x', yl: 'y' });
    P.clip(g);
    P.curve(g, fn, api.css('--ink'), 2.4);
    g.restore();
    const hov = P.inside(f.ptr) && !f.dragging;
    const gx = hov ? Math.max(-0.2, Math.min(5.2, P.iX(f.ptr.x))) : px;
    const ghost = f.anim('ghost', hov ? 1 : 0);
    if (ghost > 0.01 && hov) {
      g.globalAlpha = 0.5 * ghost;
      api.circle(g, [P.X(gx), P.Y(fn(gx))], 4, null, api.css('--mute'));
      g.globalAlpha = 1;
    }
    const X = P.X(px), Y = P.Y(fn(px));
    const r = Math.min(wide ? H * 0.36 : 46, 150);
    api.circle(g, [X, Y], r / ZOOM * 1.05, api.css('--dx'), null, 1.5);
    const hot = f.anim('knob', f.nearHandle || f.dragging ? 1 : 0);
    api.knob(g, [X, Y], api.css('--dx'), hot);
    let cx, cy;
    if (wide) { cx = plotW + (W - plotW) / 2; cy = H / 2; }
    else { cx = W - r - 14; cy = r + 14; }
    const lift = f.anim('lens', api.inRect(f.ptr, cx - r, cy - r, 2 * r, 2 * r) ? 1 : 0);
    const rr = r + 3 * lift;
    g.save();
    g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2);
    g.fillStyle = api.css('--card'); g.fill();
    g.clip();
    const sx = P.W / 5.6 * ZOOM, sy = P.H / 4.4 * ZOOM;
    const toL = (x, y) => [cx + (x - px) * sx, cy - (y - fn(px)) * sy];
    g.strokeStyle = api.css('--line'); g.lineWidth = 1;
    const span = rr / sx;
    g.strokeStyle = api.css('--ink'); g.lineWidth = 2.6; g.beginPath();
    for (let i = 0; i <= 60; i++) { const x = px - span + 2 * span * i / 60; const [a, b] = toL(x, fn(x)); if (i) g.lineTo(a, b); else g.moveTo(a, b); }
    g.stroke();
    const dx = span * 0.55;
    const A = toL(px, fn(px)), B = toL(px + dx, fn(px)), C = toL(px + dx, fn(px + dx));
    api.line(g, A, B, api.css('--dx'), 2.2);
    api.line(g, B, C, api.css('--dy'), 2.2);
    api.label(g, 'dx', (A[0] + B[0]) / 2, A[1] + (fn(px + dx) > fn(px) ? 16 : -16), api.css('--dx'));
    api.label(g, 'dy', B[0] + 18, (B[1] + C[1]) / 2, api.css('--dy'));
    g.restore();
    api.circle(g, [cx, cy], rr, api.alpha(api.css('--dx'), 0.55 + 0.3 * lift), null, 1.5 + lift);
    api.text(g, `× ${ZOOM}`, cx, cy + rr - 14, api.css('--mute'), 'center', 12);
    const slope = dfn(px);
    api.text(g, `dy/dx = ${slope.toFixed(2)}`, cx, cy - rr + 16, api.css('--ink'), 'center', 13, 600);
    f.P = P;
  }, { height: 380 });
  el.append(api.h('p', 'hero-cap', 'Drag the point along the curve. Seen close up, every smooth curve is a straight line, and the slope of that line is $\\dfrac{dy}{dx}$.'.replace(/\$([^$]+)\$/g, (m, s) => api.tex(s))));
  api.drag(f, () => f.P ? [{ x: f.P.X(px), y: f.P.Y(fn(px)), set: x => { px = Math.max(0, Math.min(5, f.P.iX(x))); } }] : [], { onEmpty: x => { if (f.P && f.P.inside({ in: true, x, y: f.P.pad.t + 1 })) px = Math.max(0, Math.min(5, f.P.iX(x))); } });
};

Course.lesson({
  id: 'prologue', num: 0, label: '', chapter: '00', minutes: 2,
  part: 'Beginnings',
  title: 'Prologue',
  summary: 'Why this book was written, in three paragraphs.',
  blocks: [
    { type: 'orig', to: 'end' },
  ],
});
}
