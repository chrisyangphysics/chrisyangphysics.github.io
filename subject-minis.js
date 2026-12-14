// One self-contained activity per subject. Reopening a dialog starts a fresh attempt.
const subjectMinis = (() => {
  const cn = text => '<span lang="zh" class="cn">' + text + '</span>';
  const both = (en, zh) => en + cn(zh);
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const resetIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/></svg>';
  const styles = `
    .mini-study{font:15px/1.45 'Segoe UI',Arial,sans-serif;color:var(--ink);text-align:left;letter-spacing:normal}
    .mini-study .cn{display:block;margin:.15em 0 0;font:400 13px/1.5 'Microsoft YaHei',sans-serif;letter-spacing:normal;color:var(--dim)}
    .mini-study p{margin:0}
    .mini-study .mini-task{font-weight:600;margin:12px 0}
    .mini-study button{display:flex;align-items:center;justify-content:center;min-width:0;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);font-weight:600;line-height:1.35;padding:6px;cursor:pointer}
    .mini-study button:hover{border-color:var(--teal);color:var(--teal)}
    .mini-study button[aria-pressed=true]{border-color:var(--teal);box-shadow:inset 0 0 0 1px var(--teal);background:var(--grid)}
    .mini-study button.mini-wrong{color:var(--accent);border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
    .mini-study button.mini-right{background:var(--teal);color:var(--paper);border-color:var(--teal)}
    .mini-study :focus-visible{outline:3px solid var(--accent);outline-offset:2px}
    .mini-study .mini-reset{margin:5px 0 0 auto;gap:5px;padding:0 5px;border:0;background:transparent;font-size:14px;color:var(--dim)}
    .mini-reset svg{width:17px}
    .mini-reset .cn{margin:0}
    .mini-info{margin-top:12px;padding:10px 13px;background:var(--bg);border-left:3px solid var(--line);border-radius:3px 10px 10px 3px;font-size:14px}
    .mini-info[data-state=correct]{border-color:var(--teal);background:var(--grid)}
    .mini-info[data-state=retry]{border-color:var(--accent)}
    .mini-plot{display:block;width:100%;max-height:min(29vh,238px);min-height:154px;height:auto;stroke:none;fill:var(--dim);background:var(--bg);border-radius:14px;font:14px var(--mono,monospace)}
    .mini-equation{display:block;text-align:center;color:var(--teal);font:italic 23px var(--serif);margin:8px 0 4px}
    .mini-axis{display:grid;align-items:center;grid-template-columns:7em minmax(40px,1fr) 1.7em;gap:10px;font-size:14px;font-weight:600}
    .mini-axis .cn{display:inline;margin-left:4px}
    .mini-axis output{font:600 16px var(--mono,monospace);text-align:right}
    .mini-axis input[type=range]{width:100%;height:44px;min-width:0;padding:0;margin:0;border:0;border-radius:6px;accent-color:var(--teal);cursor:pointer;background:none}
    .mini-sequence{display:grid;grid-template-columns:17px repeat(4,minmax(0,1fr)) 17px;gap:5px;align-items:center;text-align:center;background:var(--bg);border-radius:14px;padding:14px 5px;font:600 14px var(--mono,monospace);color:var(--dim)}
    .mini-ends{display:flex;flex-direction:column;gap:53px;align-items:center}
    .mini-base{position:relative;display:grid;gap:0;justify-items:center}
    .mini-base::before,.mini-base::after{content:'';position:absolute;top:20px;left:-3px;right:-3px;height:3px;background:var(--line);z-index:0}
    .mini-base::after{top:auto;bottom:20px}
    .mini-base b,.mini-base span,.mini-choices button{font:600 20px var(--mono,monospace)}
    .mini-base b,.mini-base span{position:relative;display:grid;place-items:center;width:100%;max-width:52px;height:42px;border:1.5px dashed var(--line);border-radius:11px;color:var(--dim);z-index:1}
    .mini-base [data-letter],.mini-choices button{border:1px solid #0002;color:#19333b}
    .mini-study [data-letter=A]{background:#ffe18c}
    .mini-study [data-letter=C]{background:#ffc1ac}
    .mini-study [data-letter=G]{background:#b8dbff}
    .mini-study [data-letter=T]{background:#a3e8ce}
    .mini-base span.mini-next{border-color:var(--teal);color:var(--teal);background:var(--paper)}
    .mini-base span:not([data-letter]):not(.mini-next){background:var(--bg)}
    .mini-base i{height:32px;display:flex;gap:5px}
    .mini-base i em{border-left:2px dashed var(--teal)}
    .mini-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    .mini-choices{grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px}
    .mini-choices button:hover{color:#19333b;border-color:var(--teal)}
    .mini-choices button:disabled{cursor:default;opacity:.65}
    .mini-study .mini-activity{flex-direction:column;font-size:14px;padding:10px 3px}
    .mini-activity svg{display:block;width:64px;max-width:90%;margin-bottom:6px;stroke:#203e42;stroke-width:2}
    .mini-activity b{display:block;margin-top:6px;color:var(--teal);font:600 16px var(--mono,monospace)}
    .mini-activity .cn{margin:1px 0 0}
    .mini-study .mini-prompt{margin:12px 0 8px;font-size:14px}
  `;

  function activity(host, task, content) {
    if (!document.querySelector('style[data-mini-study]')) {
      const style = document.createElement('style');
      style.dataset.miniStudy = '';
      style.textContent = styles;
      document.head.append(style);
    }
    host.innerHTML = '<div class="mini-study"><p class="mini-task">' + task + '</p>' +
      content + '<div class="mini-info" role="status" aria-atomic="true"></div>' +
      '<button class="mini-reset" type="button">' + resetIcon + both('Reset','重置') + '</button></div>';
    const get = selector => host.querySelector(selector);
    function tell(en, zh, state = '') {
      const box = get('.mini-info');
      box.dataset.state = state;
      box.innerHTML = both(en, zh);
    }
    return {get, tell, reset:get('.mini-reset')};
  }

  function line(host) {
    const x = a => 154 + a * 21, y = b => 103 - b * 21;
    const points = [[0,-1],[2,3]];
    const grid = repeat(13,i => 'M'+x(i-6)+' 19v168') + repeat(9,i => 'M28 '+y(i-4)+'h252');
    const marks = [-4,-2,2,4].map(i => '<text x="'+x(i)+'" y="120" text-anchor="middle">'+i+'</text>' +
      '<text x="'+(i<0?163:145)+'" y="'+(y(i)+5)+'" text-anchor="'+(i<0?'start':'end')+'">'+i+'</text>').join('');
    const targets = points.map(([a,b]) =>
      '<g transform="translate('+x(a)+' '+y(b)+')"><circle r="6" fill="var(--paper)" stroke="var(--accent)" stroke-width="2.5"/>' +
      '<path d="M-2 0l2 2 4-5" stroke="var(--paper)" fill="none" stroke-width="2"/></g>').join('');
    const control = (key, en, zh) =>
      '<label class="mini-axis"><span>'+both(en,zh)+'</span><input type="range" data-axis="'+key+'" min="-3" max="3" step="1" value="0">' +
      '<output>0</output></label>';
    const {get,tell,reset} = activity(host,
      both('Pass a line through (0,&nbsp;−1) and (2,&nbsp;3).','让直线同时经过 (0,&nbsp;−1) 和 (2,&nbsp;3)。'),
      '<svg class="mini-plot" viewBox="0 0 308 206" role="img" aria-label="Coordinate grid with two target points">' +
      '<path d="'+grid+'" stroke="var(--line)" stroke-width=".85"/>' +
      '<path d="M13 103H292l-6-4m6 4-6 4 M154 196V8l-4 6m4-6 4 6" stroke="var(--dim)" stroke-width="1.5" fill="none"/>' +
      marks+'<text x="294" y="119">x</text><text x="164" y="15">y</text>' +
      '<path class="mini-line" stroke="var(--teal)" stroke-width="3" fill="none"/>'+targets+'</svg>' +
      '<output class="mini-equation"></output>' + control('m','Slope','斜率') + control('c','Intercept','截距'));
    const m = get('[data-axis=m]'), c = get('[data-axis=c]');
    const marker = host.querySelectorAll('.mini-plot circle');
    function draw() {
      const a = m.valueAsNumber, b = c.valueAsNumber;
      m.nextElementSibling.textContent = a;
      c.nextElementSibling.textContent = b;
      const mx = !a ? '' : (a < 0 ? '−' : '') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'x';
      const offset = b < 0 ? ' − ' : mx ? ' + ' : '';
      get('.mini-equation').textContent = 'y = ' + mx + (b || !a ? offset + Math.abs(b) : '');
      get('.mini-line').setAttribute('d','M'+x(-6)+' '+y(b-6*a)+' L'+x(6)+' '+y(b+6*a));
      const hit = points.map(([u,v],i) => {
        const on = a*u + b === v;
        marker[i].setAttribute('fill',on ? 'var(--teal)' : 'var(--paper)');
        marker[i].setAttribute('stroke',on ? 'var(--teal)' : 'var(--accent)');
        return on;
      });
      if (hit.every(Boolean)) tell('Both points match! Rise 4, run 2. The slope is 4 ÷ 2 = 2.','两点都命中！向右 2 格，上升 4 格，斜率是 2。','correct');
      else if (hit[0]) tell('One hit. Keep the intercept and adjust the slope.','命中一点。固定截距，再调斜率。');
      else if (hit[1]) tell('The line hits (2, 3). Where should it cross the y-axis?','已过 (2, 3)。直线还应在何处与 y 轴相交？');
      else tell('Start at x = 0. The intercept moves the line up and down.','先看 x = 0 的点，调截距让直线上下平移。');
    }
    m.oninput = c.oninput = draw;
    reset.onclick = () => { m.value = c.value = '0'; draw(); };
    draw();
  }

  function dna(host) {
    const sequence = 'AGTC', pair = {A:'T',T:'A',C:'G',G:'C'};
    const {get,tell,reset} = activity(host,
      both('Build the matching DNA strand from left to right.','从左到右，补全 DNA 互补链。'),
      '<div class="mini-sequence"><div class="mini-ends"><span>5′</span><span>3′</span></div>' +
      [...sequence].map(base => '<div class="mini-base"><b data-letter="'+base+'">'+base+'</b><i></i><span>·</span></div>').join('') +
      '<div class="mini-ends"><span>3′</span><span>5′</span></div></div><div class="mini-options mini-choices">' +
      [...'ACGT'].map(base => '<button type="button" data-letter="'+base+'">'+base+'</button>').join('') + '</div>');
    const slots = [...host.querySelectorAll('.mini-base span')];
    const buttons = [...host.querySelectorAll('.mini-choices button')];
    let current = 0;
    function next() {
      const slot = slots[current];
      slot.classList.add('mini-next');
      slot.textContent = '?';
    }
    function start() {
      current = 0;
      slots.forEach(el => {
        el.textContent = '·';
        el.className = '';
        el.previousElementSibling.innerHTML = '';
        delete el.dataset.letter;
      });
      buttons.forEach(btn => { btn.disabled = false; btn.classList.remove('mini-wrong'); });
      next();
      tell('Which base pairs with A?','哪个碱基和 A 配对？');
    }
    buttons.forEach(btn => btn.onclick = () => {
      const chosen = btn.dataset.letter, base = sequence[current], right = pair[base];
      buttons.forEach(b => b.classList.remove('mini-wrong'));
      if (chosen !== right) {
        btn.classList.add('mini-wrong');
        tell('Try again. '+base+' pairs with '+right+' in DNA.','再试一次。DNA 中 '+base+' 和 '+right+' 配对。','retry');
        return;
      }
      const slot = slots[current++], count = 'AT'.includes(base) ? 2 : 3;
      slot.classList.remove('mini-next');
      slot.textContent = slot.dataset.letter = chosen;
      slot.previousElementSibling.innerHTML = '<em></em>'.repeat(count);
      if (current === sequence.length) {
        tell('All four match! A–T has two hydrogen bonds and G–C has three.','全部配对成功！A–T 之间有两个氢键，G–C 之间有三个。','correct');
        buttons.forEach(b => b.disabled = true);
        reset.focus({preventScroll:true});
      } else {
        next();
        tell(base+'–'+chosen+' forms '+count+' hydrogen bonds. Now pair '+sequence[current]+'.',
          base+'–'+chosen+' 形成 '+count+' 个氢键。接下来给 '+sequence[current]+' 配对。');
      }
    });
    reset.onclick = start;
    start();
  }

  function cost(host) {
    const choices = [
      ['Read','阅读',6,'<path d="M4 7Q20 3 32 10Q44 3 60 7V42Q45 38 32 45Q19 38 4 42Z" fill="#7ccac2"/><path d="M8 4Q23 1 32 8Q41 1 56 4V37Q43 35 32 41Q21 35 8 37Z" fill="#fff4ce"/><path d="M32 8V41M14 14l11 2M14 21l9 2M40 16l10-2M40 23l10-2"/><path d="M44 5v11l4-4 3 2V4" fill="#ff8465"/>'],
      ['Cycle','骑车',9,'<circle cx="15" cy="32" r="12" fill="#b7dfed"/><circle cx="49" cy="32" r="12" fill="#b7dfed"/><path d="M15 32l8-17 9 17H15M23 15h19L32 32M49 32L39 6h8" stroke="#b75726" stroke-width="3"/><path d="M23 15l-3-6m-6 0h11M32 32l4 5h4" stroke-width="3"/>'],
      ['Paint','绘画',4,'<path d="M24 43C3 40 2 15 22 6C41-3 60 9 55 24C51 34 42 23 36 29C29 36 42 46 24 43Z" fill="#f4c589"/><circle cx="21" cy="30" r="4" fill="#fffcf1"/><circle cx="17" cy="19" r="4" fill="#ff8061"/><circle cx="29" cy="12" r="4" fill="#87cbb7"/><circle cx="42" cy="14" r="4" fill="#72abff"/><path d="M55 24L40 41L59 27Z" fill="#d77349"/><path d="M40 41q-6-3-10 5q7 2 10-5" fill="#77b892"/>']
    ];
    const {get,tell,reset} = activity(host,
      both('One free hour. Pick one activity. The points show how much you value each hour.','只有一小时，任选一项。分数代表你对每项活动的估值。'),
      '<div class="mini-options">'+choices.map(([en,zh,points,icon]) =>
        '<button type="button" class="mini-activity" aria-pressed="false"><svg viewBox="0 0 64 50" aria-hidden="true">'+
        icon+'</svg>'+both(en,zh)+'<b>'+points+' pts</b></button>').join('')+'</div>'+
      '<div class="mini-cost" hidden><p class="mini-prompt">'+both('What is your opportunity cost?','你的机会成本是多少？')+'</p>' +
      '<div class="mini-options">'+repeat(3,()=>'<button type="button"></button>')+'</div></div>');
    const activities = [...host.querySelectorAll('.mini-activity')];
    const answers = [...host.querySelectorAll('.mini-cost button')];
    function start() {
      get('.mini-cost').hidden = true;
      activities.forEach(b => b.setAttribute('aria-pressed','false'));
      tell('Each activity takes the full hour. You can only do one.','每项都要一整小时，不能同时选择两项。');
    }
    activities.forEach((btn,i) => btn.onclick = () => {
      activities.forEach((b,j) => b.setAttribute('aria-pressed',String(j===i)));
      const others = choices.filter((_,j)=>i!==j);
      const best = others[0][2]>others[1][2] ? others[0] : others[1];
      const values = [others[0][2], others[1][2], others[0][2]+others[1][2]];
      get('.mini-cost').hidden = false;
      tell('Consider the two activities you gave up. Which was worth more?','看看放弃的两项，哪一项对你更有价值？');
      answers.forEach((answer,j) => {
        answer.className = '';
        answer.textContent = values[j]+' pts';
        answer.onclick = () => {
          answers.forEach(b => b.className = '');
          if (values[j] === best[2]) {
            answer.className = 'mini-right';
            tell('Correct! '+best[0]+' was the best alternative, worth '+best[2]+' points.',
              '答对了！放弃的最佳选择是'+best[1]+'，价值 '+best[2]+' 分。','correct');
          } else {
            answer.className = 'mini-wrong';
            if (j===2) tell('You can only use the hour once. Pick the value of one alternative.','只能用这一个小时，不能把两项价值相加。','retry');
            else tell('The other alternative was worth more. Try again.','另一项放弃的活动价值更高，再试试。','retry');
          }
        };
      });
    });
    reset.onclick = start;
    start();
  }

  return {
    mathematics:{en:'Match the line',zh:'一次函数挑战',keywords:'straight line linear graph coordinate geometry gradient slope intercept y=mx+c 数学 直线 坐标 函数 图像 斜率 截距',mount:line},
    biology:{en:'DNA base pairs',zh:'DNA 碱基配对',keywords:'DNA complementary strand bases A T C G hydrogen bonds 生物 互补链 氢键 碱基 配对 双螺旋',mount:dna},
    economics:{en:'Opportunity cost',zh:'机会成本',keywords:'scarcity choice trade-off next best alternative 经济学 稀缺性 取舍 选择 机会成本',mount:cost}
  };
})();
