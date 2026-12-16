/* voice.js - Tamil speech, shared by the overlay and the dashboard (Voice tab).
   Engines: 'auto' = online Tamil voice first (OBS can capture it), then a voice installed in the browser
            'online' = only the online voice      'browser' = only a Tamil voice installed in the browser */
(function () {
  const V = { vol: 0.9, rate: 1, engine: 'auto', voiceName: '', voices: [], onVoices: null };

  function cleanMsg(m) { // make a chat comment safe and short to read aloud
    return String(m || '').replace(/https?:\/\/\S+/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 160);
  }
  function chunkText(t, max = 170) { // online TTS accepts about 200 characters per request
    const out = []; let cur = '';
    for (const w of String(t).split(' ')) { if ((cur + ' ' + w).trim().length > max) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) out.push(cur); return out;
  }
  /* fill {name} {amount} {count} {message} {said} in a line */
  V.fill = function (tpl, a, readComment) {
    a = a || {};
    const msg = readComment === false ? '' : cleanMsg(a.message);
    const said = msg ? ' அவர் சொன்னது: ' + msg + '.' : '';
    const vals = { name: a.name || '', amount: a.amount || '', count: a.count != null ? a.count : '', message: msg, said };
    return String(tpl || '').replace(/\{(name|amount|count|message|said)\}/g, (m, k) => vals[k]).replace(/\s+/g, ' ').trim();
  };

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    V.voices = speechSynthesis.getVoices();
    if (V.onVoices) V.onVoices(V.voices);
  }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  V.tamilVoice = function () {
    if (V.voiceName) { const v = V.voices.find(v => `${v.name} (${v.lang})` === V.voiceName); if (v) return v; }
    return V.voices.find(v => /^ta([-_]|$)/i.test(v.lang)) || null;
  };

  /* each returns { ok, error } and never throws */
  function speakOnline(text) {
    return new Promise(async resolve => {
      const guard = setTimeout(() => resolve({ ok: false, error: 'Online voice timed out' }), 60000);
      for (const part of chunkText(text)) {
        const r = await new Promise(done => {
          const a = new Audio('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ta&q=' + encodeURIComponent(part));
          a.volume = Math.max(0, Math.min(1, V.vol)); a.playbackRate = V.rate;
          a.onended = () => done({ ok: true });
          a.onerror = () => done({ ok: false, error: 'Online Tamil voice could not load (no internet, or Google blocked it)' });
          a.play().catch(e => done({ ok: false, error: e && e.name === 'NotAllowedError' ? 'Click once on this page to allow sound' : 'Online voice failed: ' + (e && e.message) }));
          setTimeout(() => done({ ok: true }), 20000);
        });
        if (!r.ok) { clearTimeout(guard); return resolve(r); }
      }
      clearTimeout(guard); resolve({ ok: true });
    });
  }
  function speakBrowser(text) {
    return new Promise(resolve => {
      if (!('speechSynthesis' in window)) return resolve({ ok: false, error: 'This browser has no speech engine' });
      const v = V.tamilVoice();
      if (!v) return resolve({ ok: false, error: 'No Tamil voice installed in this browser (Edge has "Valluvar" built in)' });
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.volume = Math.max(0, Math.min(1, V.vol)); u.rate = V.rate; u.pitch = .9;
      u.onend = () => resolve({ ok: true });
      u.onerror = e => resolve({ ok: false, error: e && e.error === 'not-allowed' ? 'Click once on this page to allow sound' : 'Browser voice error: ' + (e && e.error) });
      setTimeout(() => resolve({ ok: true }), 40000);
      speechSynthesis.speak(u);
    });
  }
  V.speak = async function (text) {
    text = String(text || '').trim();
    if (!text || V.vol <= 0) return { ok: true, how: 'silent' };
    const order = V.engine === 'online' ? ['online'] : V.engine === 'browser' ? ['browser'] : ['online', 'browser'];
    let last = { ok: false, error: 'No voice engine' };
    for (const e of order) {
      last = e === 'online' ? await speakOnline(text) : await speakBrowser(text);
      if (last.ok) return { ok: true, how: e };
    }
    return last;
  };
  /* call from a click so browsers allow sound later */
  V.unlock = function () {
    try { const c = new (window.AudioContext || window.webkitAudioContext)(); c.resume(); } catch (e) { /* ignore */ }
    try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { /* ignore */ }
  };

  window.Voice = V; window.cleanMsg = cleanMsg; window.chunkText = chunkText;
})();
