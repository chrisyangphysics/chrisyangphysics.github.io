'use strict';
// Only contact the external editor when the student opens this workspace.
const advancedLab = (() => {
  const host = document.getElementById('advanced');
  const zh = () => !document.documentElement.classList.contains('no-zh');
  const pair = (en, cn) => `${en} <span class="zh" lang="zh">${cn}</span>`;
  const get = selector => host.querySelector(selector);

  // The same 6 V parallel circuit as the DC bench. Wire flag 1 shows current.
  const junction = [
    '$ 1 5e-6 10.2 50 6 50 5e-11',
    'v 128 256 128 96 0 0 40 6 0 0 0.5',
    'w 128 96 272 96 1',
    'w 272 96 416 96 0',
    'r 272 96 272 208 0 30',
    'r 416 96 416 208 0 60',
    'w 272 208 272 256 1',
    'w 416 208 416 256 1',
    'w 416 256 272 256 0',
    'w 272 256 128 256 0', ''
  ].join('\n');
  const samples = [
    ['blank', 'Blank circuit', '空白电路',
      'Choose a part under Draw (☰ on phones), then drag between two points. Right-click a part to add a scope.',
      '在“绘制”里选器材（手机点右上角 ☰），拖动放置元件。右键点击元件可添加示波器。'],
    ['junction', 'Kirchhoff’s law', '基尔霍夫电流定律',
      'A 6 V cell feeds 30 Ω and 60 Ω branches. Compare their currents with the current before the junction.',
      '6 V 电源接入 30 Ω 和 60 Ω 两条并联支路。比较流入节点的总电流与两条支路的电流之和。'],
    ['capac', 'AC & capacitor', '交流与电容',
      'Compare the voltage across the capacitor with the current through it. Which waveform peaks first?',
      '在示波器上比较电容两端电压与流过电容的电流。哪条波形先到达峰值？'],
    ['cap', 'RC charging', 'RC 充放电',
      'Flip the switch to discharge the capacitor. Increase the capacitance and compare the time taken.',
      '拨动开关，让电容放电。增大电容后再比较放电时间。'],
    ['inductac', 'AC & inductor', '交流与电感',
      'Compare the phase of current and voltage across the inductor. Adjust the inductance and repeat.',
      '比较电感中的电流与两端电压的相位。调节电感后再观察。'],
    ['transformerdown', 'Step-down transformer', '降压变压器',
      'Compare the primary and secondary peak voltages. Check the scales of the two scopes.',
      '比较原、副线圈的峰值电压，注意两幅示波器的量程。'],
    ['lrc', 'RLC oscillations', 'RLC 振荡',
      'Press Reset and compare the three traces. How does a higher resistance affect damping?',
      '点击“重置”比较三条波形。增大电阻后，振荡衰减有何变化？'],
    ['fullrect', 'Bridge rectifier', '桥式整流',
      'Compare the input and load voltage traces. Count the output peaks over one input cycle.',
      '对照输入电压与负载电压的波形，数一数一个输入周期内的输出波峰。'],
    ['wheatstone', 'Wheatstone bridge', '惠斯通电桥',
      'Double-click a resistor to change its value. Adjust another arm to restore zero bridge current.',
      '双击一个电阻修改阻值。调节另一桥臂，使桥路中央的电流恢复为零。']
  ];
  let current = 0, frame, sourceLanguage, panel, select;
  function source(index) {
    const name = samples[index][0];
    const url = new URL('https://www.falstad.com/circuit/circuitjs.html');
    const dark = document.documentElement.classList.contains('dark');
    const flags = {
      lang: zh() ? 'zh' : 'en', euroResistors: true, whiteBackground: !dark,
      conventionalCurrent: true, positiveColor: dark ? '#7be2cf' : '#006962',
      negativeColor: dark ? '#ffa57b' : '#b44620', currentColor: '#eea437',
      selectColor: dark ? '#89caff' : '#0580b8'
    };
    for (const [key,value] of Object.entries(flags)) url.searchParams.set(key, value);
    if (name === 'junction') return url.href + '&cct=' + encodeURIComponent(junction);
    url.searchParams.set('startCircuit', name + '.txt');
    return url.href;
  }
  function labels() {
    samples.forEach(([,en,cn], i) => {
      select.options[i].textContent = zh() ? en + ' · ' + cn : en;
    });
    get('.cj-external').href = source(current);
    get('.cj-preference').hidden = sourceLanguage === zh();
  }
  function load(index) {
    current = index;
    sourceLanguage = zh();
    const [,en,cn,hint,tip] = samples[index];
    get('.cj-hint').innerHTML = pair(hint,tip);
    labels();
    const pending = get('.cj-loading');
    pending.hidden = false;
    frame = document.createElement('iframe');
    frame.title = 'CircuitJS · ' + (zh() ? cn : en);
    frame.referrerPolicy = 'no-referrer';
    // The cross-origin app loads its own examples and local files. No parent
    // navigation, pop-ups or communication with the DC bench is required.
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads');
    frame.addEventListener('load', e => {
      if (e.target === frame) pending.hidden = true;
    });
    frame.src = source(index);
    get('.cj-canvas').replaceChildren(frame);
  }
  function confirmLoad() {
    const message = zh()
      ? '载入电路会替换当前在线画布。请先用“文件 → 另存为”保存修改。继续载入？'
      : 'Loading replaces the online circuit. Save any edits with File → Save As first. Continue?';
    if (window.confirm(message)) load(select.selectedIndex);
    else select.selectedIndex = current;
  }
  function fullscreenLabel() {
    const expanded = document.fullscreenElement === panel || panel.classList.contains('cj-expanded');
    get('.cj-full').innerHTML = expanded ? pair('Exit','退出全屏') : pair('Full screen','全屏');
  }
  async function fullscreen() {
    if (document.fullscreenElement === panel) await document.exitFullscreen();
    else if (panel.classList.contains('cj-expanded')) panel.classList.remove('cj-expanded');
    else {
      try { await panel.requestFullscreen() }
      catch { panel.classList.add('cj-expanded') }
    }
    fullscreenLabel();
  }
  function open() {
    if (frame) return;
    host.innerHTML = `
      <div class="cj-panel">
        <div class="cj-bar">
          <label for="cj-example">${pair('CircuitJS','在线电路')}</label>
          <select id="cj-example" aria-label="CircuitJS examples · 电路示例"></select>
          <button type="button" class="cj-reload">${pair('Reload','重载')}</button>
          <a class="cj-external" target="_blank" rel="noopener noreferrer">${pair('<span>New tab ↗</span>','打开原例')}</a>
          <button type="button" class="cj-full"></button>
        </div>
        <p class="cj-preference" hidden>Save edits and reload to change the editor language.
          <span class="zh" lang="zh">请先保存，再重新载入以切换编辑器语言。</span></p>
        <p class="cj-hint" aria-live="polite"></p>
        <div class="cj-stage">
          <div class="cj-canvas"></div>
          <p class="cj-loading" role="status">${pair('Connecting to Falstad…','正在连接在线编辑器…')}</p>
        </div>
      </div>
      <div class="cj-info">
        <p>${pair('Requires internet. Use File → Save As for a separate CircuitJS file. Some symbols differ from CIE diagrams.',
          '需联网。用“文件 → 另存为”单独保存 CircuitJS 电路。部分符号与 CIE 试卷略有不同。')}</p>
        <details>
          <summary>${pair('Parts, scopes & files','器材、示波器与文件')}</summary>
          <p>${pair('Toggle Options → White Background for a white or black canvas. Keep European Resistors selected for rectangular resistors.',
            '在“选项”中勾选或取消“白色背景”即可切换白底和黑底。保留“欧标电阻符号”可使用矩形电阻。')}</p>
          <p>${pair('Open Draw or search for a component. Drag to place it and connect wires at the ends. Double-click to edit. On smaller screens open the menu at the top right.',
            '从“绘制”或搜索框选取器材，拖动放置，导线在端点相连。双击可编辑，小屏可点右上角菜单。')}</p>
          <p>${pair('Right-click a part and choose View in Scope. Right-click the trace to change the plotted quantity or scale. On phones, rotate to landscape for multiple traces.',
            '右键点击元件，选择在示波器中查看。右键点击波形可切换显示量或调整刻度。手机查看多幅波形时建议横屏。')}</p>
          <p>${pair('Use File → Open File to continue a saved circuit. The new tab starts from the original example. Edits stay in this tab until you reload or choose a different example.',
            '用“文件 → 打开文件”继续已保存的电路。新窗口只打开原例。本页切换工作台会保留编辑，重新载入或切换示例会替换画布。')}</p>
          <a href="https://github.com/pfalstad/circuitjs1" target="_blank" rel="noopener noreferrer">CircuitJS · Paul Falstad &amp; Iain Sharp · GPL-2.0-or-later ↗</a>
        </details>
      </div>`;
    panel = get('.cj-panel');
    select = get('#cj-example');
    for (const [id] of samples) select.add(new Option('', id));
    select.onchange = confirmLoad;
    get('.cj-reload').onclick = confirmLoad;
    get('.cj-full').onclick = fullscreen;
    document.addEventListener('fullscreenchange',fullscreenLabel);
    panel.addEventListener('keydown', e => {
      if (e.key === 'Escape' && panel.classList.contains('cj-expanded')) fullscreen();
    });
    // A preference change must never discard a live circuit.
    new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    fullscreenLabel();
    load(0);
  }
  function close() {
    if (!panel) return;
    if (document.fullscreenElement === panel) document.exitFullscreen();
    panel.classList.remove('cj-expanded');
    fullscreenLabel();
  }
  return {open, close};
})();
