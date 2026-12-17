/* Remplace les services de claude.ai quand Mate tourne en appli autonome :
   - sample : l'IA, via l'API Claude avec la clé gardée sur cet appareil
   - dictation : la reconnaissance vocale du navigateur (Chrome, Safari ; pas Brave)
   - tts, db, user : absents, l'appli prend la voix du téléphone et garde les données sur l'appareil */
(function () {
  const get = k => localStorage.getItem('mate.' + k) || '';
  const MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'];
  let clientP = null, clientKey = '';

  function client() {
    const key = get('apiKey');
    if (!key) return Promise.reject({ code: 'nokey' });
    if (!clientP || clientKey !== key) {
      clientKey = key;
      clientP = import('./vendor/anthropic-sdk.js')
        .then(m => new m.default({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2 }))
        .catch(e => { clientP = null; throw { code: 'offline' }; });
    }
    return clientP;
  }

  function mapError(e) {
    if (e && e.code && !e.status) return e;
    if (!navigator.onLine) return { code: 'offline' };
    const s = e && e.status, msg = String((e && e.message) || '').toLowerCase();
    if (s === 401 || s === 403) return { code: 'badkey' };
    if (s === 429) return { code: 'rate_limited' };
    if (s === 529 || msg.includes('overloaded')) return { code: 'busy' };
    if (s === 400 && msg.includes('credit')) return { code: 'credit' };
    if (!s) return { code: 'offline' };
    return { code: 'api', detail: e.message };
  }

  async function sample(messages, opts) {
    const c = await client();
    const model = MODELS.includes(get('model')) ? get('model') : MODELS[0];
    const req = { model, max_tokens: 8000, messages, output_config: { effort: 'low' } };
    let r;
    try {
      if (model === 'claude-haiku-5-5') r = await c.messages.create(req);
      else r = await c.beta.messages.create(Object.assign(req, { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }));
    } catch (e) { throw mapError(e); }
    if (r.stop_reason === 'refusal') throw { code: 'refusal' };
    return { text: (r.content || []).filter(b => b.type === 'text').map(b => b.text).join('') };
  }

  function dictation() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    const cb = { p: () => {}, f: () => {}, s: () => {} };
    let rec = null;
    const make = () => {
      const r = new SR();
      r.lang = 'en-AU'; r.interimResults = true; r.continuous = true;
      r.onstart = () => cb.s({ state: 'listening' });
      r.onend = () => { rec = null; cb.s({ state: 'idle' }); };
      r.onerror = () => {};
      r.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript.trim();
          if (e.results[i].isFinal) { if (t) cb.f({ text: t }); }
          else interim += (interim ? ' ' : '') + t;
        }
        cb.p({ text: interim });
      };
      return r;
    };
    return {
      onPartial: f => { cb.p = f; }, onFinal: f => { cb.f = f; }, onState: f => { cb.s = f; },
      start: () => new Promise((ok, ko) => { try { rec = make(); rec.start(); ok(); } catch (e) { ko({ code: 'failed' }); } }),
      stop: () => { if (rec) rec.stop(); return Promise.resolve(); }
    };
  }

  const impl = { sample, dictation: dictation() };
  window.claude = { use: n => Promise.resolve(impl[n] || null) };
  window.mateMODELS = MODELS;
})();
