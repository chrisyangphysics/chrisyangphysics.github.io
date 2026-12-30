// Umami Cloud ingestion only. This public site ID cannot read reports.
// Keep all analytics credentials, read tokens and share URLs out of the repository.
(() => {
  'use strict';
  const website = '8e21cea4-2a38-4bbc-bd8c-6b223cfb5fd3';
  const host = 'chrisyangphysics.github.io';
  if (window.top !== window || location.origin !== 'https://' + host ||
      !website || typeof fetch !== 'function') return;

  // Never forward raw URLs, arbitrary fragments, form values, searches or answers.
  const subjects=['mathematics','physics','chemistry','biology','economics','psychology'];
  const stages=['','-ig','-as','-a2','-sl','-hl'];
  const directory=['','subjects','classroom','courses','resources','labs','labs-chemistry-nacl',
    ...subjects.map(s=>'labs-'+s),
    ...stages.flatMap(stage=>['downloads'+stage,'papers'+stage,'videos'+stage,
      ...subjects.flatMap(s=>['','-files','-papers','-videos'].map(type=>s+stage+type))])];
  const routes = new Map([
    ['/', directory],
    ['/circuits.html', ['dc','ac','halfwave','fullwave','circuitjs']],
    ['/ray-lab.html', ['blank','periscope','reflect','internal-reflection','lens-images']],
    ['/bench.html', ['spring','moments','heat','lens','wire','induction']],
    ['/practical.html', ['pendulum','resistance']],
    ['/studio.html', ['progressive', 'standing', 'ripple', 'critical', 'diffraction', 'interference', 'doppler']],
    ['/waves.html', ['intensity', 'polarisation']],
    ['/phase.html', ['']],
    ['/lychee.html', ['']],
    ['/naming.html', ['']],
    ['/bonding.html', ['ionic', 'ionic-practice', 'current', 'naming', 'metal', 'pairs', 'networks', 'shapes']],
    ['/chemistry.html', ['', 'shape', 'imf', 'trends', 'water', 'summary']],
    ['/nuclear.html', ['nuclear', 'mass', 'curve', 'random', 'half',
      'workbook-19', 'workbook-22', 'workbook-23', 'cards-19', 'cards-22', 'cards-23']],
    ['/quantum.html', ['home', 'photon', 'intro', 'lab', 'diffraction', 'spectra']],
    ['/capacitance.html', ['capacitance', 'plates', 'networks', 'storage', 'rc', 'flow']],
    ['/labs.html', ['all', 'flow', 'plates', 'networks', 'storage', 'rc']],
    ['/downloads.html', ['']]
  ]);
  const path = location.pathname === '/index.html' ? '/' : location.pathname;
  const keys = routes.get(path);
  if (!keys) return;

  function currentPage() {
    const key = location.hash.slice(1);
    // Stage and topic changes belong to the same directory view.
    if (path === '/' && key.startsWith('labs-physics-')) return '/#labs-physics';
    if (path === '/' && !keys.includes(key) && key !== 'top') return null; // legacy redirects
    const section = keys.includes(key) ? key : keys[0];
    return section === keys[0] ? path : path + '#' + section;
  }
  function enabled() {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return false;
    try { return localStorage.getItem('physics.stats.off') !== '1'; }
    catch { return false; }
  }
  function source() {
    try {
      const url = new URL(document.referrer);
      return /^https?:$/.test(url.protocol) && url.hostname !== host ? url.origin : '';
    } catch { return ''; }
  }

  let previous = '';
  function send(url, name, file) {
    if (!url || !enabled()) return;
    const payload = {
      website, hostname: host, url,
      title: document.title, language: navigator.language,
      screen: screen.width + 'x' + screen.height,
      referrer: source()
    };
    if (name) {
      payload.name = name;
      payload.data = {file};
    }
    // Use Umami's public collection endpoint, not its dashboard API.
    // Requests are independent of page rendering, navigation and download success.
    try {
      fetch('https://gateway.umami.is/api/send', {
        method:'POST', credentials:'omit', referrerPolicy:'origin', keepalive:true,
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({type:'event', payload})
      }).catch(() => {});
    } catch {}
  }
  function view() {
    const url = currentPage();
    if (document.visibilityState !== 'visible' || !url || url === previous) return;
    previous = url;
    send(url);
  }
  addEventListener('hashchange', view);
  document.addEventListener('visibilitychange', view);
  addEventListener('pageshow', e => {
    if (e.persisted) { previous = ''; view(); }
  });
  view();

  if (path === '/') window.trackPublicPreview = file => {
    if (/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(file)) send('/#downloads','resource_preview',file);
  };
  if (path !== '/downloads.html') return;
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0) return;
    const link = event.target.closest?.('a.save, a.preview, a.bundle');
    if (!link) return;
    const file = link.getAttribute('href');
    if (!/^ig-[a-z0-9-]+\.(?:pdf|zip)$/.test(file)) return;
    const action = !link.hasAttribute('download') ? 'preview_pdf'
      : file.endsWith('.zip') ? 'download_zip' : 'download_pdf';
    send(currentPage(), action, file);
  });
})();
