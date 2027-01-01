// Two players: the two phones show each other a QR code, then talk directly over the Wi-Fi they share. No server.
const TKEY = 'conquest-two-1', A64 = { to: u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), from: t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) };

// What one phone must know to reach the other, packed small enough for an easy QR code:
// kind, version, connection name and password, certificate fingerprint, and the addresses it answers on.
const Code = {
  pack(sdp, kind) {
    const g = r => (sdp.match(r) || [])[1] || '', uf = g(/a=ice-ufrag:(\S+)/), pw = g(/a=ice-pwd:(\S+)/), fp = g(/a=fingerprint:sha-256 (\S+)/i).split(':').map(h => parseInt(h, 16)), list = [];
    for (const m of sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)) {
      const [, a, p] = m, port = [p >> 8, p & 255]; if (/^\d+\.\d+\.\d+\.\d+$/.test(a)) { const q = a.split('.').map(Number); if (q[0] !== 127) list.push([q[0] === 192 || q[0] === 10 || q[0] === 172 ? 0 : 2, [4, ...q, ...port]]); }
      else if (/^[0-9a-f-]{36}\.local$/i.test(a)) list.push([1, [1, ...a.slice(0, 36).replace(/-/g, '').match(/../g).map(h => parseInt(h, 16)), ...port]]);
      else if (a.includes(':') && a !== '::1') { const [l, r = ''] = a.split('::'), x = l ? l.split(':') : [], y = r ? r.split(':') : [], w = a.includes('::') ? [...x, ...Array(8 - x.length - y.length).fill('0'), ...y] : x; if (w.length === 8) list.push([3, [6, ...w.flatMap(h => { const n = parseInt(h, 16); return [n >> 8, n & 255]; }), ...port]]); }
    }
    if (!list.length) return null; list.sort((a, b) => a[0] - b[0]); const s = t => [t.length, ...[...t].map(c => c.charCodeAt(0))];
    return A64.to([kind, ...RELEASE.match(/../g).slice(0, 3).map(h => parseInt(h, 16)), ...s(uf), ...s(pw), ...fp, ...list.slice(0, 5).flatMap(l => l[1])]);
  },
  // back to { kind, sdp, tag }, or null if it is not one of ours
  open(t) {
    try {
      const m = String(t).replace(/\s+/g, '').match(/(?:#2p=|AOC2\.)([\w-]+)/); if (!m) return null; const b = A64.from(m[1]); let i = 4; const str = () => { const n = b[i++], s = String.fromCharCode(...b.slice(i, i + n)); i += n; return s; }, uf = str(), pw = str(), hex = n => n.toString(16).padStart(2, '0');
      if (b[0] > 1 || !/^[\w+/]{4,32}$/.test(uf) || !/^[\w+/]{22,64}$/.test(pw)) return null; const fp = [...b.slice(i, i += 32)].map(n => hex(n).toUpperCase()).join(':'), c = []; if (fp.length !== 95) return null;
      while (i < b.length) { const k = b[i++], n = k === 4 ? 4 : 16, a = [...b.slice(i, i += n)], port = b[i] << 8 | b[i + 1]; i += 2; if (!(port > 0)) return null; const h = a.map(hex).join(''); c.push([k === 4 ? a.join('.') : k === 6 ? h.match(/.{4}/g).join(':') : `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}.local`, port]); }
      const sdp = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', `a=ice-ufrag:${uf}`, `a=ice-pwd:${pw}`, `a=fingerprint:sha-256 ${fp}`, `a=setup:${b[0] ? 'active' : 'actpass'}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ...c.map(([a, p], n) => `a=candidate:${n + 1} 1 udp ${2122260223 - n * 256} ${a} ${p} typ host`), ''].join('\r\n');
      return { kind: b[0], same: [b[1], b[2], b[3]].map(hex).join('') === RELEASE.slice(0, 6), sdp };
    } catch { return null; }
  }
};

// the wire itself: messages in order, long ones in pieces
class Link {
  constructor(got, state) { this.got = got; this.part = ''; this.open = false; this.dead = false; const pc = this.pc = new RTCPeerConnection({ iceServers: [] }); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && this.open) this.lose(); }; pc.ondatachannel = e => this.wire(e.channel); this.state = state; }
  wire(dc) { this.dc = dc; const up = () => { if (this.open || this.dead) return; this.open = true; this.state('open'); }; dc.onopen = up; dc.onclose = () => this.lose(); dc.onmessage = e => { const k = e.data[0], t = e.data.slice(1); if (k === '+') { this.part += t; if (this.part.length > 4e6) this.lose(); return; } const s = this.part + t; this.part = ''; let m; try { m = JSON.parse(s); } catch { return; } if (Array.isArray(m) && !this.dead) this.got(m); }; if (dc.readyState === 'open') up(); }
  send(m) { if (!this.dc || this.dc.readyState !== 'open') return; const s = JSON.stringify(m), n = 12000; try { let i = 0; for (; s.length - i > n; i += n) this.dc.send('+' + s.slice(i, i + n)); this.dc.send('.' + s.slice(i)); } catch { this.lose(); } }
  lose() { if (this.dead) return; const was = this.open; this.close(); if (was) this.state('lost'); }
  close() { this.dead = true; try { this.pc.close(); } catch { } }
  async ready(d) { const pc = this.pc; await pc.setLocalDescription(d); if (pc.iceGatheringState !== 'complete') await new Promise(y => { const t = setTimeout(y, 2500); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); y(); } }; }); return pc.localDescription.sdp; }
  async offer() { this.wire(this.pc.createDataChannel('battle')); return Code.pack(await this.ready(await this.pc.createOffer()), 0); }
  async answer(sdp) { await this.pc.setRemoteDescription({ type: 'offer', sdp }); return Code.pack(await this.ready(await this.pc.createAnswer()), 1); }
  accept(sdp) { return this.pc.setRemoteDescription({ type: 'answer', sdp }); }
}

const Two = {
  set: Object.assign({ house: 'tor', map: 'vale' }, parse0('conquest-two-set')), link: null, cam: null, go: 0, host: false, mine: null,
  // ---------- what to play ----------
  kept() { const t = parse0(TKEY); return t && t.s ? t : null; },
  open() {
    this.stop(); const k = this.kept(), draw = () => `<p class="lede">Play a friend who is beside you. Both phones need the same Wi-Fi, but it doesn\u2019t need internet.</p>${k ? `<button class="chap next" data-a="carry"><span class="n">${IC.army}</span><span><b>Carry on your match</b><small>${esc(k.n)}, ${mmss(k.t)} in. Show a code to start</small></span><small></small></button>` : ''}<h3 class="h">Your house</h3><div class="grid">${Object.keys(HOUSES).map(h => `<button class="pick ${this.set.house === h ? 'on' : ''}" data-k="house" data-v="${h}"><span class="sw" style="background:${HOUSES[h].c}"></span><b>${HOUSES_TEXT[h].name}</b><ul>${HOUSES[h].perk.map(p => `<li>${p}</li>`).join('')}</ul></button>`).join('')}</div><h3 class="h">The land</h3><div class="grid">${Object.keys(MAPS).map(m => `<button class="pick ${this.set.map === m ? 'on' : ''}" data-k="map" data-v="${m}"><b>${MAPS[m].n}</b><small>${MAPS[m].d}</small></button>`).join('')}</div><p class="soft" style="margin-top:9px;font-size:15px">The phone that shows the first code picks the land.</p>`;
    this.page(draw(), [['host', 'Show a code', 1], ['join', 'Scan a code', 1]], a => { if (a === 'host') this.offer(null); if (a === 'join') this.join(null); if (a === 'carry') this.offer(k); }, () => { }, b => { this.set[b.dataset.k] = b.dataset.v; LS.set('conquest-two-set', JSON.stringify(this.set)); const e = $('sheet').querySelector('.in'), y = e.scrollTop; e.innerHTML = draw(); e.scrollTop = y; });
  },
  page(html, acts, f, back, pick) { sheet('Two players', html, acts.length ? 'x' : '', (k, b) => { if (k === 'x') return back ? back() : this.open(); if (b.dataset.a) return f(b.dataset.a, b); if (pick && b.dataset.k) pick(b); }, 'Back'); const e = $('sheet').querySelector('footer'); if (e) { e.className = 'two'; e.innerHTML = acts.map(([a, t, m]) => `<button data-a="${a}" class="${m ? 'main' : ''}">${t}</button>`).join(''); } },
  say(t) { this.page(`<p class="lede center">${t}</p>`, []); },
  fail(h, t) { this.stop(); closeSheet(); card({ h, t, ch: [{ t: 'Try again', main: 1, f: () => this.open() }, { t: 'Back to the title' }] }); },

  // ---------- finding each other ----------
  stop() { this.go++; clearTimeout(this.timer); this.shut(); if (this.link) { this.link.close(); this.link = null; } },
  shut() { clearInterval(this.scanT); if (this.cam) { this.cam.getTracks().forEach(t => t.stop()); this.cam = null; } },
  // The camera comes first even on the phone that shows its code: Safari only tells a page this phone's own address once the camera is allowed.
  async eye() { if (this.cam && this.cam.active) return; this.cam = null; const go = this.go; try { const c = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } }); if (go !== this.go) return c.getTracks().forEach(t => t.stop()); this.cam = c; } catch { } },
  tools() { return this.libs || (this.libs = Promise.all(['qr-make.js', 'qr-read.js'].map(f => new Promise((y, n) => { const s = document.createElement('script'); s.src = f; s.onload = y; s.onerror = n; document.head.append(s); }))).catch(e => { this.libs = null; throw e; })); },
  async begin(why) { this.stop(); const go = this.go; this.say(why); await this.eye(); if (go !== this.go) return 0; try { await this.tools(); this.link = new Link(m => go === this.go && this.got(m), s => go === this.go && this.state(s)); } catch { this.fail('This browser can\u2019t do it', 'Two players needs Safari or Chrome, up to date, with the game fully loaded.'); return 0; } return go === this.go ? go : 0; },
  nowifi() { this.fail('No Wi-Fi', 'This phone isn\u2019t on a network the other one can reach. Turn on Wi-Fi and join the same one. In airplane mode, Wi-Fi can be switched back on by itself.'); },
  async offer(k) {
    this.host = true; this.mine = k; const go = await this.begin('Allow the camera, so this phone can read your friend\u2019s code too.'); if (!go) return; let c = null; try { c = await this.link.offer(); } catch { } if (go !== this.go) return; if (!c) return this.nowifi();
    const show = () => this.page(`<h3 class="h center">1. Let your friend scan this</h3>${this.qr(location.origin + location.pathname + '#2p=' + c)}<p class="lede center">On their phone: Two players, then Scan a code. Their Camera app works too.</p>`, [['copy', 'Copy it instead'], ['next', 'Next: scan theirs', 1]], (a, b) => { if (a === 'copy') this.copy(location.origin + location.pathname + '#2p=' + c, b); if (a === 'next') this.scan('2. Now scan their code', 'It appears on their phone once they have scanned yours.', 1, take, show); });
    const take = async r => { this.say('Connecting\u2026'); this.timer = setTimeout(() => this.lost(), 20000); try { await this.link.accept(r.sdp); } catch { this.lost(); } }; show();
  },
  async join(first) {
    this.host = false; this.mine = null; const go = await this.begin('Allow the camera, so this phone can read your friend\u2019s code.'); if (!go) return;
    const take = async r => { this.say('Reading the code\u2026'); let c = null; try { c = await this.link.answer(r.sdp); } catch { return go === this.go && this.fail('That code didn\u2019t work', 'Ask your friend to show a new one.'); } if (go !== this.go) return; if (!c) return this.nowifi(); this.page(`<h3 class="h center">Now let your friend scan this</h3>${this.qr('AOC2.' + c)}<p class="lede center">On their phone: Next, then point it here. The battle starts by itself.</p>`, [['copy', 'Copy it instead']], (a, b) => this.copy('AOC2.' + c, b)); };
    first ? take(first) : this.scan('Scan your friend\u2019s code', 'On their phone: Two players, then Show a code.', 0, take);
  },
  lost() { this.fail('The phones couldn\u2019t reach each other', 'Check that both are on the same Wi-Fi, then try again with new codes. Some public Wi-Fi keeps phones apart. If yours does, try one phone\u2019s Personal Hotspot.'); },
  qr(t) { const q = qrcode(0, 'L'); q.addData(t, 'Byte'); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg class="qr" viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="#fff" d="M-4-4h${n + 8}v${n + 8}h-${n + 8}z"/><path d="${d}"/></svg>`; },
  async copy(t, b) { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { } if (ok) b.textContent = 'Copied. Send it to them'; else card({ h: 'Your code', html: `<textarea readonly>${esc(t)}</textarea>`, ch: [{ t: 'Done', main: 1, f: () => { G.stop = true; } }] }); },
  check(t, kind) { const r = Code.open(t); if (!r) return 'That isn\u2019t a code from this game'; if (r.kind !== kind) return kind ? 'That is the first code. Scan the one on your friend\u2019s phone' : 'That is an answer code. Ask your friend to tap Show a code'; return r.same ? r : 'old'; },
  older() { this.fail('Different versions', 'The two phones have different versions of the game. Open it on both while online, wait a few seconds, close it, and open it again.'); },
  scan(h, t, kind, f, back) {
    const go = this.go, done = r => { clearInterval(this.scanT); if (typeof r === 'string') return r === 'old' ? (this.older(), true) : false; Snd.play('ready'); if (navigator.vibrate) navigator.vibrate(30); f(r); return true; };
    this.page(`<h3 class="h center">${h}</h3>${this.cam ? '<video class="cam" playsinline muted autoplay></video>' : '<p class="lede center">The camera is off for this page. Allow it in the browser\u2019s settings, or paste the code instead.</p>'}<p class="lede center" id="scans">${t}</p>`, [['paste', 'Paste a code instead']], () => card({ h: 'Paste their code', html: '<textarea spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>', ch: [{ t: 'Use this code', main: 1, stay: 1, f: (m, b) => { const r = this.check(m.querySelector('textarea').value, kind); if (typeof r === 'string' && r !== 'old') { b.textContent = r; return Snd.play('no'); } m.hidden = true; done(r); } }, { t: 'Back', f: () => { G.stop = true; } }] }), back ? () => { clearInterval(this.scanT); back(); } : undefined);
    if (!this.cam) return; const v = $('sheet').querySelector('video'); v.srcObject = this.cam; v.play().catch(() => { }); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); clearInterval(this.scanT);
    this.scanT = setInterval(() => { if (go !== this.go || !v.isConnected) return clearInterval(this.scanT); const w = v.videoWidth, e = v.videoHeight; if (!w || v.readyState < 2) return; const s = Math.min(w, e), n = Math.min(640, s); c.width = c.height = n; x.drawImage(v, (w - s) / 2, (e - s) / 2, s, s, 0, 0, n, n); const q = jsQR(x.getImageData(0, 0, n, n).data, n, n, { inversionAttempts: 'dontInvert' }); if (!q || !q.data) return; const r = this.check(q.data, kind); if (typeof r === 'string' && r !== 'old') return put($('scans'), r + '.'); done(r); }, 150);
  },

  // ---------- connected ----------
  state(s) { if (s === 'open') { clearTimeout(this.timer); this.shut(); this.say('Connected'); this.link.send(['hello', RELEASE, this.set.house]); } if (s === 'lost') this.dropped(); },
  got(m) {
    const k = m[0]; if (k === 'hello') { if (m[1] !== RELEASE) return this.older(); this.foe = Object.hasOwn(HOUSES, m[2]) ? m[2] : 'tor'; if (this.host) this.deal(this.mine); return; }
    if (k === 'begin' && !this.host) { const o = m[1] || {}; if (!Object.hasOwn(MAPS, o.map) || !Array.isArray(o.h) || !o.h.every(h => Object.hasOwn(HOUSES, h)) || !Number.isInteger(o.seed)) return; this.link.send(['ready']); return this.play(this.fresh(o), 1); }
    if (k === 'carry' && !this.host) { const s = this.revive(m[1]); if (!s) return this.fail('That match could not be opened', 'The save was damaged. Start a new match instead.'); s.me = 1 - s.me; this.link.send(['ready']); return this.play(s, s.me, 1); }
    if (k === 'ready') { this.deaf = false; return; } if (k === 'again') { this.theirs = true; return this.rematch(); } if (k === 'bye') return this.left();
    if (k === 'away') { this.away = !!m[1]; if (G.mode === 'play' && this.away && !S.over) toast('The other player has left the game for a moment'); return; } if (this.deaf) return; if (k === 'fix') return Net.gotFix(m[1]); Net.get(m);
  },
  deal(k) {
    this.deaf = true; let s = k && this.revive(k.s); if (k && !s) { this.forget(); return this.fail('That match could not be opened', 'The save was damaged. Start a new match instead.'); }
    if (s) { this.link.send(['carry', k.s]); return this.play(s, s.me, 1); } const o = { map: this.set.map, seed: Math.random() * 1e9 | 0, h: [this.set.house, this.foe] }; this.link.send(['begin', o]); this.play(this.fresh(o), 0);
  },
  fresh(o) { return this.dress(new Sim({ skirmish: true, two: 1, size: 64, seed: o.seed, rs: o.seed ^ 0x5bd1e995, map: o.map, diff: 0, relics: 4, players: o.h.map((h, i) => ({ house: h, team: i, human: 1, name: '' })) })); },
  // names and colours come from this phone's own book, never from the wire
  dress(s) { const [a, b] = s.P, name = h => HOUSES_TEXT[h].name; a.name = name(a.house); a.col = HOUSES[a.house].c; b.name = a.house === b.house ? name(b.house).replace('House', 'Rebel') : name(b.house); b.col = a.house === b.house ? '#2fc4b2' : HOUSES[b.house].c; return s; },
  revive(t) { try { const s = Sim.load(t); return s && s.o.two && s.P.length === 2 && s.P.every((p, i) => p.i === i && Object.hasOwn(HOUSES, p.house)) && Object.hasOwn(MAPS, s.o.map) && (s.me === 0 || s.me === 1) ? this.dress(s) : null; } catch { return null; } },
  play(s, side, carried) {
    s.me = side; this.theirs = this.ours = false; this.away = false; G.done = false;
    Net.start(side, m => this.link && this.link.send(m), { stall: t => this.stall(t), refused: w => { Snd.play('no'); toast(w); }, pace: (own, was) => { drawTop(); if (!own || G.paused !== was) toast(G.paused ? (own ? 'Paused for both of you' : 'The other player paused. Tap II to carry on') : own ? 'On we go' : was ? 'The other player carried on' : `The other player set the speed to ${G.speed}\u00d7`); }, fixed: n => { this.dress(n); setLand(n); mimg = null; panel(1); } });
    begin(s); if (carried) { G.paused = true; drawTop(); toast('Paused where you left it. Either of you can tap II to carry on'); } else { const q = s.P[1 - side]; toast(`You are ${s.P[side].name}. ${q.name} is somewhere out there`); } this.stay();
  },
  // keep the screen from falling asleep in the middle of a battle
  async stay() { try { if (navigator.wakeLock && !document.hidden) this.lock = await navigator.wakeLock.request('screen'); } catch { } },
  stall(t) { const shown = this.waiting; if (!t) { this.slow = 0; if (shown) { this.waiting = false; $('modal').hidden = true; G.stop = false; } return; } if (S.over) return; if (t > 1.5 && !this.slow) { this.slow = 1; toast('Waiting for the other phone\u2026'); } if (t > 8 && !shown && $('modal').hidden) { this.waiting = true; card({ h: 'Waiting for the other phone', t: 'The battle stands still until it answers. It may be locked, or the other player may have switched to another app.', ch: [{ t: 'Connect again with new codes', main: 1, f: () => this.again() }, { t: 'Leave for the title screen', s: 'The match is kept', f: () => this.leave() }] }); } },
  again() { this.waiting = false; save(); this.end(); toTitle(); this.open(); },
  leave() { this.waiting = false; save(); if (this.link) this.link.send(['bye']); const l = this.link; this.link = null; if (l) setTimeout(() => l.close(), 400); this.end(); toTitle(); },
  end() { Net.end(); this.stop(); if (this.lock) { this.lock.release().catch(() => { }); this.lock = null; } },
  dropped() { if (G.mode !== 'play' || !S.o.two) return this.lost(); if (S.over || G.done) { Net.end(); this.alone(); return; } this.waiting = false; save(); this.end(); closeSheet(); card({ h: 'The connection dropped', t: 'The match is kept on both phones. Connect again with new codes to carry on where you were.', ch: [{ t: 'Connect again', main: 1, f: () => { toTitle(); this.open(); } }, { t: 'Leave for the title screen', f: toTitle }] }); },
  left() { if (G.mode !== 'play' || !S.o.two) return this.fail('The other player left', 'Start again when you are both ready.'); if (S.over || G.done) { Net.end(); this.alone(); return; } this.waiting = false; save(); this.end(); closeSheet(); card({ h: 'The other player left', t: 'The match is kept, so you can carry on another time.', ch: [{ t: 'Back to the title', main: 1, f: toTitle }] }); },

  // ---------- keeping, ending ----------
  save() { const t = JSON.stringify({ at: Date.now(), t: S.t, n: title(), s: S.save() }); canStore = LS.set(TKEY, t) && canStore; },
  forget() { try { localStorage.removeItem(TKEY); } catch { } },
  alone() { const b = $('modal').querySelector('[data-i="0"]'); if (!$('modal').hidden && b) { b.disabled = true; b.textContent = 'The other player has gone'; } },
  finish(won, why, stats) { card({ h: won ? 'Victory' : 'Defeat', html: `<p class="t">${won && S.over.how === 'war' ? 'Your rival has fallen.' : why}</p>${stats}`, ch: [{ t: 'Play again', s: 'Same houses, new land', main: 1, stay: 1, f: (m, b) => { if (!this.link || this.ours) return; this.ours = true; b.textContent = 'Waiting for the other player\u2026'; this.link.send(['again']); this.rematch(); } }, { t: 'Back to the title', f: () => { if (this.link) this.link.send(['bye']); const l = this.link; this.link = null; if (l) setTimeout(() => l.close(), 400); this.end(); toTitle(); } }] }); if (!this.link || this.link.dead) this.alone(); },
  rematch() { if (this.ours && this.theirs && this.host) this.deal(null); },
  menu() {
    const tg = k => `${{ music: 'Music', fx: 'Sound effects' }[k]}: ${Snd[k] ? 'on' : 'off'}`, snd = k => ({ t: tg(k), stay: 1, f: (m, b) => { Snd.set(k, !Snd[k]); b.textContent = tg(k); } });
    card({ h: 'Menu', t: 'The battle goes on while this is open. Use the speed button to pause it for both of you.', ch: [{ t: 'Back to the battle', main: 1 }, { t: 'How to play', f: () => openGuide() }, { t: 'People and buildings', f: () => openBook() }, snd('music'), snd('fx'), { t: 'Leave for the title screen', s: 'The match is kept on both phones', f: () => this.leave() }, { t: 'Surrender', s: 'The other player wins', f: () => card({ h: 'Surrender?', t: 'The other player wins at once.', ch: [{ t: 'Keep fighting', main: 1 }, { t: 'Surrender', f: () => { if (!Net.on) return; Do.resign(); if (G.paused) Net.pace(1); } }] }) }] });
  },

  // a code read by the Camera app opens the game with the code in the address
  boot() {
    const look = () => { if (!location.hash.startsWith('#2p=')) return; const t = location.hash; history.replaceState(null, '', location.pathname + location.search); if (G.mode === 'play') return; const r = this.check(t, 0); if (r === 'old') return this.older(); if (typeof r === 'string') return this.fail('That code didn\u2019t work', r + '.'); this.stop(); const draw = () => `<p class="lede">Your friend wants a battle. Choose your house, then join.</p><h3 class="h">Your house</h3><div class="grid">${Object.keys(HOUSES).map(h => `<button class="pick ${this.set.house === h ? 'on' : ''}" data-k="house" data-v="${h}"><span class="sw" style="background:${HOUSES[h].c}"></span><b>${HOUSES_TEXT[h].name}</b><ul>${HOUSES[h].perk.map(p => `<li>${p}</li>`).join('')}</ul></button>`).join('')}</div>`; this.page(draw(), [['go', 'Join the battle', 1]], () => this.join(r), () => { }, b => { this.set.house = b.dataset.v; LS.set('conquest-two-set', JSON.stringify(this.set)); $('sheet').querySelector('.in').innerHTML = draw(); }); };
    look(); addEventListener('hashchange', look); document.addEventListener('visibilitychange', () => { if (!Net.on || !this.link) return; this.link.send(['away', +document.hidden]); if (!document.hidden) this.stay(); });
  }
};
function parse0(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } }
