(() => {
  'use strict';
  const mint = 'var(--diagram-mint,#80efd5)', amber = 'var(--diagram-gold,#ffca83)', white = 'var(--diagram-ink,#edf9fe)', steel = 'var(--diagram-steel,#9ebac7)';
  const repeat = (count, make) => Array.from({length: count}, (_, i) => make(i)).join('');
  const label = (x, y, text, color = white, size = 19) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${text}</text>`;

  // A 100 N/m spring, with a continuous, progressively softer response above 4 N.
  const extension = force => force + 0.4 * Math.max(0, force - 4) ** 2; // cm
  const natural = 6; // cm
  function springGraph(force) {
    const x = cm => 392 + 28 * cm;
    const y = n => 265 - 32 * n;
    const px = x(extension(force)), py = y(force);
    const color = force > 4 ? amber : mint;
    return `
      <path d="${repeat(9, i => `M${x(i)} 73V265`)}${repeat(7, i => `M392 ${y(i)}H616`)}"
        stroke="#426577" stroke-width="1" fill="none"/>
      <path d="M392 54V265H634" stroke="${steel}" stroke-width="2" fill="none"/>
      <path d="M386 55l6 -10 6 10M633 259l10 6 -10 6" fill="${steel}"/>
      ${repeat(7, i => label(371, y(i) + 6, i, white, 18))}
      ${repeat(5, i => label(x(i * 2), 290, i * 2, white, 18))}
      ${label(392, 31, 'F / N')}${label(586, 322, 'x / cm')}
      <path d="M392 265L504 137" fill="none" stroke="${mint}" stroke-width="4"/>
      <path d="M504 137L560 73" stroke="${mint}" stroke-width="2" stroke-dasharray="6 5"/>
      <path d="M504 137Q532 105 ${x(extension(6))} 73" stroke="${amber}" stroke-width="4" fill="none"/>
      <path d="M392 ${py}H${px}V265" stroke="${color}" stroke-dasharray="5 4" stroke-width="1.8" fill="none"/>
      <circle cx="${px}" cy="${py}" r="12" fill="${color}" opacity=".18"/>
      <circle cx="${px}" cy="${py}" r="6" fill="${color}" stroke="#0c2636" stroke-width="2"/>`;
  }

  function springRig({mass}) {
    const force = mass / 100; // g = 10 N/kg, mass in grams
    const zero = 50 + natural * 15;
    const tip = zero + extension(force) * 15;
    const pitch = (tip - 66) / 9;
    const turns = repeat(9, i => `M115 ${58 + i * pitch}c0 3 52 ${pitch / 2 - 3} 52 ${pitch / 2}`);
    const back = repeat(9, i => `M167 ${58 + (i + 0.5) * pitch}c0 3 -52 ${pitch / 2 - 3} -52 ${pitch / 2}`);
    const color = force > 4 ? amber : mint;
    return `
      <defs>
        <linearGradient id="spring-metal">
          <stop stop-color="#6792a3"/><stop offset=".35" stop-color="#f1fbff"/>
          <stop offset=".64" stop-color="#b3cedc"/><stop offset="1" stop-color="#578296"/>
        </linearGradient>
      </defs>
      <rect x="25" y="18" width="11" height="303" rx="4" fill="url(#spring-metal)"/>
      <rect x="17" y="317" width="301" height="16" rx="6" fill="#426679" stroke="${steel}"/>
      <rect x="20" y="25" width="281" height="11" rx="4" fill="#6e93a4" stroke="${steel}"/>
      <rect x="16" y="19" width="30" height="23" rx="4" fill="#305468" stroke="${steel}"/>
      <circle cx="31" cy="30" r="6" fill="${white}"/>
      <rect x="246" y="36" width="66" height="271" rx="4" fill="#e1edf0"/>
      <path d="${repeat(81, i => `M246 ${50 + i * 3}h${i % 5 ? 8 : 20}`)}" stroke="#204754" stroke-width="1.3"/>
      ${repeat(9, i => label(287, 56 + i * 30, i * 2, '#133645', 18))}
      ${label(279, 20, 'cm')}
      <path d="M89 ${zero}H244" stroke="${steel}" stroke-width="1.6" stroke-dasharray="5 4"/>
      ${label(78, zero + 6, 'L₀', steel)}
      <g fill="none" stroke-linecap="round">
        <path d="M141 36V50L115 58${back}M115 ${tip - 8}L141 ${tip}v9a7 7 0 1 0 7 -7"
          stroke="#658fa2" stroke-width="4"/>
        <path d="${turns}" stroke="url(#spring-metal)" stroke-width="5"/>
      </g>
      ${mass ? `
        <path d="M141 ${tip + 16}v${mass / 50 * 3 + 6}" stroke="${steel}" stroke-width="4"/>
        ${repeat(mass / 50, i => `<rect x="103" y="${tip + 21 + i * 3}" width="76" height="3.3" rx="1.5"
          fill="url(#spring-metal)" stroke="#274c5a" stroke-width=".7"/>`)}
        <path d="M78 ${tip + 8}v${12 + force * 4}m-6 -7l6 8 6 -8" fill="none" stroke="${amber}" stroke-width="3"/>
        ${label(59, tip + 26, 'F', amber)}
        <path d="M209 ${zero}V${tip}M202 ${zero}h14" fill="none" stroke="${color}" stroke-width="2"/>
        ${label(209, zero - 12, 'x', color)}` : ''}
      <path d="M135 ${tip}H231" stroke="${color}" stroke-width="3"/>
      <path d="M245 ${tip}l-17 -6v12Z" fill="${color}"/>
      ${springGraph(force)}`;
  }

  // Calculate in N cm so equal moments always cancel exactly on the control grid.
  function moments({left, right, d1, d2}) {
    const anticlockwise = left * d1, clockwise = right * d2;
    return [anticlockwise, clockwise, clockwise - anticlockwise];
  }

  function suspendedLoad(force, distance, side, color) {
    const x = 330 + side * distance * 5.6;
    const bottom = 181 + force * 10;
    return `
      <path d="M330 116H${x}V135" fill="none" stroke="${color}" stroke-width="2"/>
      <path d="M${x} 116l${-side * 10} -5v10Z" fill="${color}"/>
      ${label((330 + x) / 2 + side * 9, 103, distance + ' cm', color, 18)}
      <rect x="${x - 6}" y="135" width="12" height="34" rx="4" fill="#14394a" stroke="${color}" stroke-width="2"/>
      <circle cx="${x}" cy="152" r="3" fill="${color}"/>
      <path d="M${x} 169v12" stroke="${steel}" stroke-width="4"/>
      ${repeat(force, i => `<rect x="${x - 23}" y="${181 + i * 10}" width="46" height="9" rx="3"
        fill="${color}" fill-opacity=".77" stroke="${color}"/>
        <path d="M${x - 16} ${183 + i * 10}h11" stroke="${white}" stroke-width="2"/>`)}
      <path d="M${x} ${bottom + 4}v${12 + force * 4}m-7 -7l7 9 7 -9" fill="none" stroke="${color}" stroke-width="3.5"/>
      ${label(x + side * 6, 308, force + ' N', color, 21)}`;
  }

  function balanceRig(s) {
    const [anti, cw, net] = moments(s);
    const turnColor = net > 0 ? amber : mint;
    return `
      ${label(123, 48, (anti / 100).toFixed(2) + ' N m', mint, 21)}
      ${label(537, 48, (cw / 100).toFixed(2) + ' N m', amber, 21)}
      ${net ? `<g transform="translate(330 0) scale(${Math.sign(net)} 1)">
        <path d="M-98 65Q0 -16 98 65" fill="none" stroke="${turnColor}" stroke-linecap="round" stroke-width="5"/>
        <path d="M103 70L79 64 95 46Z" fill="${turnColor}"/>
      </g>` : `
        <path d="M250 41H302M358 41H410" stroke="${steel}" stroke-width="2"/>
        ${label(330, 52, '=', white, 37)}`}
      <path d="M330 94V134" stroke="${white}" stroke-width="2"/>
      <path d="M330 153L293 315H367Z" fill="#31566b" stroke="${steel}" stroke-width="2.5"/>
      <path d="M330 202L310 298H350Z" fill="#0c2636"/>
      <rect x="279" y="314" width="102" height="15" rx="5" fill="#577f90" stroke="${steel}"/>
      <rect x="41" y="137" width="578" height="30" rx="4" fill="#dcebee" stroke="${white}"/>
      <path d="${repeat(101, i => `M${50 + i * 5.6} 137v${i % 10 === 0 ? 22 : i % 5 === 0 ? 15 : 8}`)}"
        fill="none" stroke="#294d5c" stroke-width="1.5"/>
      <circle cx="330" cy="152" r="11" fill="#294d5c" stroke="${white}" stroke-width="2"/>
      <circle cx="330" cy="152" r="4.5" fill="${white}"/>
      ${suspendedLoad(s.left, s.d1, -1, mint)}
      ${suspendedLoad(s.right, s.d2, 1, amber)}`;
  }

  Object.assign(window.benches, {
    spring: {
      short: ['Spring', '弹簧'],
      title: ['Hooke’s law', '胡克定律'],
      section: '1.5.1',
      task: ['Start at zero load. Add 50 g at a time and find where the load–extension graph leaves the straight line.',
        '从空载开始，每次增加 50 g，找出载荷与伸长量的关系图开始偏离直线的位置。'],
      formula: 'F = mg   ·   x = L − L₀   ·   F = kx  (F ≤ 4 N)',
      note: ['Here g = 10 N/kg and L₀ = 6.0 cm. Above 4 N this model bends away from the straight line. It does not simulate permanent deformation.',
        '取 g = 10 N/kg，原长 L₀ = 6.0 cm。模型中超过 4 N 后伸长量与载荷不再成正比，未模拟永久形变。'],
      controls: [
        {key: 'mass', label: ['Added mass', '砝码质量'], min: 0, max: 600, step: 50, value: 300, unit: 'g'}
      ],
      read({mass}) {
        const force = mass / 100, ext = extension(force);
        return [
          {label: ['Load F', '载荷 F'], value: force.toFixed(1), unit: 'N'},
          {label: ['Length L', '长度 L'], value: (natural + ext).toFixed(1), unit: 'cm'},
          {label: ['Extension x', '伸长量 x'], value: ext.toFixed(1), unit: 'cm'}
        ];
      },
      draw: springRig
    },
    moments: {
      short: ['Moments', '力矩'],
      title: ['Balancing a beam', '杠杆平衡'],
      section: '1.5.2',
      task: ['Move the right load until the moments balance. Find a second balance point using a different force.',
        '移动右侧砝码使杠杆平衡。改变力的大小，再找一组平衡条件。'],
      formula: 'M = Fd   ·   F₁d₁ = F₂d₂',
      note: ['The uniform beam is held level at its centre. The arrow predicts rotation on release. Clockwise is positive.',
        '均匀杆以中点为支点，图示为水平释放的瞬间。箭头表示转动趋势，顺时针为正。'],
      controls: [
        {key: 'left', label: ['Left force', '左侧力'], min: 1, max: 6, step: 1, value: 3, unit: 'N'},
        {key: 'd1', label: ['Left arm', '左侧力臂'], min: 10, max: 50, step: 5, value: 40, unit: 'cm'},
        {key: 'right', label: ['Right force', '右侧力'], min: 1, max: 6, step: 1, value: 4, unit: 'N'},
        {key: 'd2', label: ['Right arm', '右侧力臂'], min: 10, max: 50, step: 5, value: 20, unit: 'cm'}
      ],
      read(s) {
        const [anti, cw, net] = moments(s);
        return [
          {label: ['Anticlockwise', '逆时针力矩'], value: (anti / 100).toFixed(2), unit: 'N m'},
          {label: ['Clockwise', '顺时针力矩'], value: (cw / 100).toFixed(2), unit: 'N m'},
          {label: ['Net moment', '合力矩'], value: (net / 100).toFixed(2), unit: 'N m'}
        ];
      },
      draw: balanceRig
    }
  });
})();
