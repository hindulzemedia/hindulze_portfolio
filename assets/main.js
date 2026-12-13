/* Hindulze.in — site interactions & animations */
(function(){
'use strict';
var WA = '919981013939';
var $ = function(s, el){ return (el || document).querySelector(s); };
var $$ = function(s, el){ return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
var mobile = matchMedia('(max-width: 760px)').matches;
var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
var wa = function(msg){ return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
var store = { get: function(k){ try { return sessionStorage.getItem(k); } catch(e){ return null; } }, set: function(k, v){ try { sessionStorage.setItem(k, v); } catch(e){} } };
var inView = function(el, cb, th){ new IntersectionObserver(function(es){ es.forEach(function(e){ cb(e.isIntersecting); }); }, { threshold: th || .2 }).observe(el); };
var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- saffron silk ribbons (hero "video") ---------- */
function Ribbons(canvas){
  var ctx = canvas.getContext('2d'), w = 0, h = 0, t = Math.random() * 50, on = false, raf = 0, my = .5, tmy = .5;
  var R = [];
  for (var i = 0; i < 7; i++) R.push({ base: .32 + i * .075, amp: 40 + Math.random() * 70, f: .0016 + Math.random() * .0012, s: .35 + Math.random() * .35, ph: Math.random() * 6, wid: 26 + Math.random() * 60, a: .18 + Math.random() * .4 });
  function size(){ var dpr = Math.min(2, devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function frame(){
    if (!canvas.isConnected){ on = false; return; }
    my += (tmy - my) * .04;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#120F0D'; ctx.fillRect(0, 0, w, h);
    var g0 = ctx.createRadialGradient(w * .75, h * .3, 0, w * .75, h * .3, Math.max(w, h) * .6);
    g0.addColorStop(0, 'rgba(254,89,3,.22)'); g0.addColorStop(1, 'rgba(254,89,3,0)'); ctx.fillStyle = g0; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-.22); ctx.translate(-w * .65, -h * .6);
    ctx.globalCompositeOperation = 'lighter';
    var W = w * 1.3, step = 14;
    for (var k = 0; k < R.length; k++){
      var r = R[k], top = [], bot = [];
      for (var x = 0; x <= W; x += step){
        var infl = 1 + .6 * Math.exp(-Math.pow((r.base - my) * 4, 2));
        var y = h * 1.2 * r.base + Math.sin(x * r.f + t * r.s + r.ph) * r.amp * infl + Math.sin(x * r.f * 2.3 - t * r.s * .7) * r.amp * .35;
        var th = r.wid * (.45 + .55 * Math.sin(x * .0022 + t * .5 + r.ph));
        top.push([x, y - th]); bot.push([x, y + th]);
      }
      var gr = ctx.createLinearGradient(0, 0, W, 0);
      gr.addColorStop(0, 'rgba(255,138,31,0)'); gr.addColorStop(.25, 'rgba(255,138,31,' + r.a + ')');
      gr.addColorStop(.6, 'rgba(254,89,3,' + (r.a + .1) + ')'); gr.addColorStop(1, 'rgba(234,35,4,' + r.a * .6 + ')');
      ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
      for (var j = 1; j < top.length; j++) ctx.lineTo(top[j][0], top[j][1]);
      for (j = bot.length - 1; j >= 0; j--) ctx.lineTo(bot[j][0], bot[j][1]);
      ctx.closePath(); ctx.fillStyle = gr; ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,180,' + (r.a * .25) + ')'; ctx.lineWidth = 1;
      for (var q = 1; q < 4; q++){
        ctx.beginPath();
        for (j = 0; j < top.length; j++){ var yy = top[j][1] + (bot[j][1] - top[j][1]) * q / 4; j ? ctx.lineTo(top[j][0], yy) : ctx.moveTo(top[j][0], yy); }
        ctx.stroke();
      }
    }
    ctx.restore();
    t += .012;
    if (on) raf = requestAnimationFrame(frame);
  }
  size(); frame();
  addEventListener('resize', function(){ size(); frame(); });
  canvas.parentElement.addEventListener('pointermove', function(e){ var r = canvas.getBoundingClientRect(); tmy = (e.clientY - r.top) / r.height; });
  if (!reduce) inView(canvas, function(v){ if (v && !on){ on = true; raf = requestAnimationFrame(frame); } else if (!v){ on = false; cancelAnimationFrame(raf); } }, 0);
}

/* ---------- saffron particle field ---------- */
function Field(canvas){
  var ctx = canvas.getContext('2d'), w = 0, h = 0, parts = [], t = Math.random() * 100, on = false, raf = 0, m = { x:-9999, y:-9999 };
  var spawn = function(p){ p.x = Math.random() * w; p.y = Math.random() * h; p.life = 80 + Math.random() * 240; p.hot = Math.random() < .35; return p; };
  function size(){ var dpr = Math.min(2, devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#120F0D'; ctx.fillRect(0, 0, w, h); parts = []; var n = Math.round(Math.min(1300, Math.max(300, w * h / 1000))); for (var i = 0; i < n; i++) parts.push(spawn({})); }
  function frame(){
    if (!canvas.isConnected){ on = false; return; }
    ctx.fillStyle = 'rgba(18,15,13,0.08)'; ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < parts.length; i++){
      var p = parts[i], a = (Math.sin(p.x * .0021 + t * .6) + Math.cos(p.y * .0026 - t * .45) + Math.sin((p.x + p.y) * .0012 + t * .3)) * Math.PI * .66;
      var vx = Math.cos(a) * 1.1, vy = Math.sin(a) * 1.1, dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
      if (d2 < 24000){ var f = (24000 - d2) / 24000 * 3.2, d = Math.sqrt(d2) || 1; vx += dx / d * f; vy += dy / d * f; }
      ctx.fillStyle = p.hot ? 'rgba(254,89,3,.9)' : 'rgba(246,241,234,.3)'; ctx.fillRect(p.x, p.y, p.hot ? 1.8 : 1.3, p.hot ? 1.8 : 1.3);
      p.x += vx; p.y += vy; p.life--;
      if (p.life < 0 || p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) spawn(p);
    }
    t += .0035; if (on) raf = requestAnimationFrame(frame);
  }
  size(); if (reduce) for (var i = 0; i < 120; i++) frame();
  addEventListener('resize', size);
  var host = canvas.parentElement;
  host.addEventListener('pointermove', function(e){ var r = canvas.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; });
  host.addEventListener('pointerleave', function(){ m.x = m.y = -9999; });
  if (!reduce) inView(canvas, function(v){ if (v && !on){ on = true; raf = requestAnimationFrame(frame); } else if (!v){ on = false; cancelAnimationFrame(raf); } }, 0);
}

/* ---------- split H1 into words ---------- */
function splitH1(root){ $$('.split-h1', root).forEach(function(h){
  var walk = function(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if (n.nodeType === 3){
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(part){
          if (!part) return;
          if (/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var i = document.createElement('span'); i.textContent = part; w.appendChild(i); frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1 && n.tagName !== 'BR'){ walk(n); }
    });
  };
  walk(h);
  $$('.w > span', h).forEach(function(s, i){ s.style.transitionDelay = (0.05 + i * 0.06) + 's'; });
});
}
/* ---------- statement ---------- */
var words = [], stmtSec = null, pSteps = [], procSec = null, tocLinks = [];
function initStatement(){
  var stmt = $('#stmt'); words = []; stmtSec = $('.statement');
  if (!stmt) return;
  var hot = (stmt.dataset.hot || '').split(',');
  stmt.innerHTML = stmt.textContent.trim().split(/\s+/).map(function(w){ return '<span class="wd' + (hot.indexOf(w.toLowerCase()) > -1 ? ' hot' : '') + '">' + w + '</span>'; }).join(' ');
  words = $$('.wd', stmt);
}
/* ---------- reveal ---------- */
var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

/* ---------- magnetic buttons ---------- */
if (fine && !reduce){
  document.addEventListener('pointermove', function(e){ var b = e.target.closest && e.target.closest('.mag'); if (!b) return; var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28) + 'px)'; });
  document.addEventListener('pointerout', function(e){ var b = e.target.closest && e.target.closest('.mag'); if (b && !b.contains(e.relatedTarget)) b.style.transform = ''; });
}

/* ---------- nav ---------- */
var nav = $('#nav'), menuBtn = $('#menuBtn'), mm = $('#mobileMenu');
if (menuBtn) menuBtn.addEventListener('click', function(){ var o = mm.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); menuBtn.textContent = o ? 'Close' : 'Menu'; onScroll(); });
function bindDropdowns(){ $$('.dd').forEach(function(dd){
  var btn = $('.dd-btn', dd), timer;
  var openedAt = 0; var open = function(){ clearTimeout(timer); if (!dd.classList.contains('open')) openedAt = Date.now(); dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); };
  var close = function(){ timer = setTimeout(function(){ dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }, 140); };
  dd.addEventListener('mouseenter', open); dd.addEventListener('mouseleave', close);
  btn.addEventListener('click', function(){ if (dd.classList.contains('open') && Date.now() - openedAt > 450){ dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } else open(); });
  dd.addEventListener('focusout', function(e){ if (!dd.contains(e.relatedTarget)) close(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
});
}
bindDropdowns();
/* ---------- scroll handler ---------- */
var prog = $('#progress');
var scrollFrame = 0;
function onScroll(){
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}
function updateScroll(){
  scrollFrame = 0;
  var de = document.documentElement, y = de.scrollTop || document.body.scrollTop, vh = innerHeight;
  if (prog) prog.style.width = (y / Math.max(1, de.scrollHeight - de.clientHeight) * 100) + '%';
  if (nav) nav.classList.toggle('solid', y > 40 || (mm && mm.classList.contains('open')));
  if (words.length){ var sr = stmtSec.getBoundingClientRect(), sp = Math.min(1, Math.max(0, -sr.top / (sr.height - vh))), lit = Math.round(sp * 1.15 * words.length); words.forEach(function(w, i){ w.classList.toggle('lit', reduce || i < lit); }); }
  if (pSteps.length){
    var cur = 0;
    pSteps.forEach(function(s, i){ var on = s.getBoundingClientRect().top < vh * .62; s.classList.toggle('lit', on || reduce); if (on) cur = i; });
    var pn = $('#procNum'), pl = $('#procLbl'), pb = $('#procBar');
    if (pn) pn.textContent = '0' + (cur + 1); if (pl) pl.textContent = pSteps[cur].dataset.l || '';
    if (pb && procSec){ var pr = procSec.getBoundingClientRect(); pb.style.width = Math.min(100, Math.max(0, (vh * .6 - pr.top) / pr.height * 100)) + '%'; }
  }
  if (tocLinks.length){ var act = null; tocLinks.forEach(function(a){ var s = document.getElementById(a.getAttribute('href').slice(1)); if (s && s.getBoundingClientRect().top < vh * .3) act = a; }); tocLinks.forEach(function(a){ a.classList.toggle('on', a === act); }); }
}
addEventListener('scroll', onScroll, { passive: true });

function initPage(){
splitH1(document);
if (!mobile){ $$('canvas.ribbons').forEach(Ribbons); $$('canvas.field').forEach(Field); }
initStatement();
pSteps = $$('.pstep'); procSec = $('#procSteps'); tocLinks = $$('.toc a[href^="#"]');
$$('.rv, .steps4, .report').forEach(function(el){ io.observe(el); });
/* ---------- FAQ ---------- */
$$('.acc-b').forEach(function(b){ b.addEventListener('click', function(){ var it = b.closest('.acc-i'), o = !it.classList.contains('open'); it.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }); });

/* ---------- city radar ---------- */
var cityList = $('#cityList');
if (cityList){
  var groups = $$('.cgrp'), cbtns = $$('.city', cityList);
  cbtns.forEach(function(b, i){ b.addEventListener('click', function(){
    groups.forEach(function(g, j){ g.classList.toggle('on', i === j); var c = $('.cdot', g), l = $('line', g); if (c) c.setAttribute('fill', (i === j || g.dataset.home) ? '#FE5903' : '#F6F1EA'); if (l) l.setAttribute('stroke', 'rgba(254,89,3,' + (i === j && !g.dataset.home ? .75 : .15) + ')'); });
    cbtns.forEach(function(x, j){ x.classList.toggle('on', i === j); x.setAttribute('aria-pressed', i === j); });
  }); });
}

/* ---------- generic filters (work + blog categories) ---------- */
function filterGroup(btnSel, itemSel, key){
  var btns = $$(btnSel); if (!btns.length) return;
  btns.forEach(function(b){ b.addEventListener('click', function(){
    btns.forEach(function(x){ x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    applyFilters();
  }); });
}
function applyFilters(){
  var wf = $('.f-btn.on[data-f]'), f = wf ? wf.dataset.f : 'all';
  $$('.w-card').forEach(function(c){ c.classList.toggle('hide', f !== 'all' && c.dataset.type !== f); });
  var cb = $('.cat-btn.on'), cat = cb ? cb.dataset.c : 'all', q = ($('#postSearch') || { value:'' }).value.trim().toLowerCase(), shown = 0;
  $$('.post[data-cat]').forEach(function(p){ var ok = (cat === 'all' || p.dataset.cat === cat) && (!q || p.dataset.search.indexOf(q) > -1); if (p.dataset.feat && cat === 'all' && !q) ok = false; p.classList.toggle('hide', !ok); if (ok) shown++; });
  var nr = $('#noResults'); if (nr) nr.classList.toggle('show', $$('.post[data-cat]').length > 0 && shown === 0);
  var fe = $('#featured'); if (fe) fe.style.display = (cat === 'all' && !q) ? '' : 'none';
}
filterGroup('.f-btn[data-f]'); filterGroup('.cat-btn');
var ps = $('#postSearch'); if (ps) ps.addEventListener('input', applyFilters);

/* ---------- share / copy link ---------- */
var copyBtn = $('#copyLink');
if (copyBtn) copyBtn.addEventListener('click', function(){
  var url = copyBtn.dataset.url || location.href, msg = $('#copyMsg');
  var done = function(ok){ if (msg) msg.textContent = ok ? 'Link copied.' : 'Copy this link: ' + url; };
  try { navigator.clipboard.writeText(url).then(function(){ done(true); }, function(){ done(false); }); } catch(e){ done(false); }
});

/* ---------- brand audit ---------- */
var quiz = $('#quiz');
if (quiz){
  var ans = {}, CIRC = 540.35, qs = $$('.q', quiz);
  var render = function(){
    var keys = Object.keys(ans), total = 0; keys.forEach(function(k){ total += ans[k]; });
    var n = keys.length;
    $('#score').textContent = total; $('#gArc').style.strokeDashoffset = CIRC - CIRC * (total / 8);
    qs.forEach(function(q, i){ q.classList.toggle('done', i in ans); });
    var leak = $('#leak'), verdict = $('#verdict'), tierEl = $('#tier');
    if (n === 0){ verdict.textContent = 'Pick one answer per question.'; tierEl.textContent = '—'; leak.classList.remove('show'); return; }
    if (n < 4){ verdict.textContent = (4 - n) + ' question' + (4 - n > 1 ? 's' : '') + ' left.'; tierEl.textContent = '…'; leak.classList.remove('show'); return; }
    var tier, msg;
    if (total <= 2){ tier = 'Muted'; msg = "Strong product, invisible brand. That's the cheapest problem to fix, and the most expensive to ignore."; }
    else if (total <= 5){ tier = 'Warm'; msg = "There's traction, but it's leaking at the top. A tighter hook and a better local funnel would change the math."; }
    else { tier = 'Loud'; msg = "The fundamentals are there. Now it's a scale game, unless you're already maxed out on attention."; }
    tierEl.textContent = tier; verdict.textContent = msg;
    var min = Math.min.apply(null, keys.map(function(k){ return ans[k]; })), wi = 0;
    for (var i = 0; i < qs.length; i++){ if (ans[i] === min){ wi = i; break; } }
    var wq = qs[wi];
    leak.innerHTML = min < 2 ? 'Your biggest leak: <b>' + wq.dataset.area + '</b>, because ' + wq.dataset.why + ' Start with: <a class="tlink" href="' + wq.dataset.link + '">' + wq.dataset.fix + ' →</a>' : 'No obvious leak. <b>Time to scale</b>: more budget behind what already works.';
    leak.classList.add('show');
    $('#auditCta').href = wa('Hi Hindulze, my brand audit score is ' + total + '/8 (' + tier + '). Weakest area: ' + wq.dataset.area + '. What should I fix first?');
  };
  qs.forEach(function(q, i){ $$('.opt', q).forEach(function(o){ o.addEventListener('click', function(){ $$('.opt', q).forEach(function(x){ x.setAttribute('aria-pressed', x === o); }); ans[i] = +o.dataset.v; render(); }); }); });
  $('#auditReset').addEventListener('click', function(){ ans = {}; $$('.opt', quiz).forEach(function(o){ o.setAttribute('aria-pressed', 'false'); }); render(); });
}

/* ---------- Meta ads calculator ---------- */
var inr = function(n){ return '₹' + Math.round(n).toLocaleString('en-IN'); };
if ($('#rBudget')){
  var calc = function(){
    var b = +$('#rBudget').value, c = +$('#rCpl').value, v = +$('#rConv').value, val = +$('#rVal').value;
    $('#oBudget').textContent = inr(b); $('#oCpl').textContent = inr(c); $('#oConv').textContent = v + '%'; $('#oVal').textContent = inr(val);
    var leads = Math.floor(b / c), cust = Math.floor(leads * v / 100);
    $('#vLeads').textContent = leads.toLocaleString('en-IN'); $('#vCust').textContent = cust.toLocaleString('en-IN');
    $('#vCpc').textContent = cust ? inr(b / cust) : '—'; $('#vRoas').textContent = '₹' + (cust * val / b).toFixed(1);
    $$('.calc input[type=range]').forEach(function(r){ r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); });
    $('#calcCta').href = wa("Hi Hindulze, I'm thinking of a " + inr(b) + '/month ad budget. Can you plan it for me?');
  };
  $$('.calc input[type=range]').forEach(function(r){ r.addEventListener('input', calc); }); calc();
}

/* ---------- contact form -> WhatsApp ---------- */
var form = $('#leadForm');
if (form){
  $$('.need .opt', form).forEach(function(p){ p.addEventListener('click', function(){ $$('.need .opt', form).forEach(function(x){ x.setAttribute('aria-pressed', x === p); }); }); });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var name = $('#fName').value.trim(), biz = $('#fBiz').value.trim(), city = $('#fCity').value.trim(), extra = ($('#fMsg') || { value:'' }).value.trim();
    var need = ($('.need .opt[aria-pressed=true]', form) || {}).textContent || '';
    if (!name || !biz){ $('#fErr').textContent = 'Please add your name and business so we can prepare your message.'; return; }
    $('#fErr').textContent = '';
    var msg = "Hi Hindulze! I'm " + name + ' from ' + biz + (city ? ' (' + city + ')' : '') + '. Interested in: ' + need + '.' + (extra ? ' ' + extra : '') + " I'd like a free strategy call.";
    $('#waLink').href = wa(msg); $('#doneText').textContent = msg;
    $('#formFields').style.display = 'none'; $('#formDone').classList.add('show');
  });
}

/* ---------- REEL PHONE FEED ---------- */
var feed = $('#feed');
if (feed){
  var reels = $$('.reel', feed), notes = $$('.note-card', feed), ri = 0, timer = 0, visible = false, screen = $('.screen', feed);
  var likeEls = $$('[data-likes]', feed), base = likeEls.map(function(e){ return +e.dataset.likes; });
  var show = function(i){
    ri = (i + reels.length) % reels.length;
    reels.forEach(function(r, j){ r.style.transform = 'translateY(' + ((j - ri) * 100) + '%)'; r.classList.toggle('on', j === ri); r.setAttribute('aria-hidden', j !== ri); });
    notes.forEach(function(n){ var active = +n.dataset.i === ri; n.classList.toggle('on', active); if (n.matches('button')) n.setAttribute('aria-pressed', active); });
    var lbl = $('#feedLbl'); if (lbl) lbl.textContent = (ri + 1) + ' / ' + reels.length;
    clearTimeout(timer); if (visible && !reduce && !mobile && feed.isConnected) timer = setTimeout(function(){ show(ri + 1); }, 6000);
  };
  var prev = $('#feedPrev'), next = $('#feedNext');
  if (prev) prev.addEventListener('click', function(){ show(ri - 1); });
  if (next) next.addEventListener('click', function(){ show(ri + 1); });
  $$('.notes:not(.right) .note-card', feed).forEach(function(card){
    card.addEventListener('click', function(){ show(+card.dataset.i); });
    card.setAttribute('aria-pressed', +card.dataset.i === ri);
  });
  var sy = null;
  if (!mobile){
    screen.addEventListener('pointerdown', function(e){ sy = e.clientY; if (screen.setPointerCapture) screen.setPointerCapture(e.pointerId); });
    screen.addEventListener('pointerup', function(e){ if (sy === null) return; var d = e.clientY - sy; sy = null; if (Math.abs(d) > 40) show(ri + (d < 0 ? 1 : -1)); });
    screen.addEventListener('pointercancel', function(){ sy = null; });
  }
  screen.addEventListener('dblclick', function(){ var r = reels[ri], h = $('.heart', r); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); var le = $('[data-likes]', r); if (le){ le.dataset.likes = +le.dataset.likes + 1; le.textContent = (+le.dataset.likes / 1000).toFixed(1) + 'k'; } });
  screen.addEventListener('keydown', function(e){ if (e.key === 'ArrowDown' || e.key === 'ArrowRight'){ e.preventDefault(); show(ri + 1); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft'){ e.preventDefault(); show(ri - 1); } });
  inView(feed, function(v){ visible = v; if (v) show(ri); else clearTimeout(timer); }, .35);
  show(0);
}

/* ---------- BEFORE / AFTER ---------- */
$$('.ba').forEach(function(ba){
  var r = $('input', ba), after = $('.after', ba), handle = $('.handle', ba);
  var set = function(v){ after.style.clipPath = 'inset(0 0 0 ' + v + '%)'; handle.style.left = v + '%'; };
  r.addEventListener('input', function(){ set(r.value); }); set(r.value);
  if (!reduce) inView(ba, function(v){ if (!v || ba.dataset.done) return; ba.dataset.done = 1; var s = performance.now(); (function an(t){ var p = Math.min(1, (t - s) / 1600), val = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p); set(val); r.value = val; if (p < 1) requestAnimationFrame(an); })(s); }, .5);
});

/* ---------- MAP PACK DEMO ---------- */
var mp = $('#mapPack');
if (mp){
  var items = $$('.mp-item', mp), fixes = $$('.fix input', mp), ROW = 66;
  var comp = [72, 64, 58, 50, 41];
  var upd = function(){
    var sc = 22; fixes.forEach(function(f){ if (f.checked) sc += +f.dataset.w; });
    var arr = comp.map(function(s, i){ return { el: items[i + 1], s: s }; }); arr.push({ el: items[0], s: sc });
    arr.sort(function(a, b){ return b.s - a.s; });
    arr.forEach(function(o, i){ o.el.style.top = (i * ROW) + 'px'; $('.rk', o.el).textContent = i + 1; });
    var pos = arr.findIndex(function(o){ return o.el === items[0]; }) + 1;
    $('#mpRank').textContent = '#' + pos; $('#mpScore').textContent = sc + '/100';
    $('#mpMsg').textContent = pos <= 3 ? 'You’re in the map pack. This is where most calls go.' : 'Not in the top 3 yet. Tick more fixes to climb.';
  };
  fixes.forEach(function(f){ f.addEventListener('change', upd); }); upd();
}

/* ---------- ADS DASHBOARD ---------- */
var dash = $('#adsDash');
if (dash){
  var DATA = {
    w1: { leads: 38, cpl: 420, ctr: '0.9%', path: 'M0 150 C60 148 120 140 180 138 S300 128 360 120 S460 112 520 108', bars: [150,140,145,138,142,136,140] },
    w4: { leads: 96, cpl: 260, ctr: '1.6%', path: 'M0 150 C60 140 120 120 180 108 S300 86 360 76 S460 62 520 56', bars: [120,110,100,96,90,84,80] },
    w8: { leads: 164, cpl: 180, ctr: '2.3%', path: 'M0 150 C60 130 120 100 180 82 S300 50 360 40 S460 26 520 18', bars: [96,86,78,70,64,58,52] }
  };
  var count = function(el, to, pre){ var from = +el.dataset.v || 0, s = performance.now(); el.dataset.v = to; (function an(t){ var p = Math.min(1, (t - s) / 900), e = 1 - Math.pow(1 - p, 3); el.textContent = (pre || '') + Math.round(from + (to - from) * e).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(an); })(s); };
  var setW = function(k){
    var d = DATA[k];
    count($('#kLeads'), d.leads); count($('#kCpl'), d.cpl, '₹'); $('#kCtr').textContent = d.ctr;
    $('#dLine').setAttribute('d', d.path); $('#dArea').setAttribute('d', d.path + ' L520 200 L0 200 Z');
    $$('#dBars rect').forEach(function(r, i){ r.setAttribute('y', d.bars[i]); r.setAttribute('height', 200 - d.bars[i]); });
    $$('.wk-btn').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.w === k); });
  };
  $$('.wk-btn').forEach(function(b){ b.addEventListener('click', function(){ setW(b.dataset.w); }); });
  inView(dash, function(v){ if (v && !dash.dataset.done){ dash.dataset.done = 1; setW('w1'); if (!reduce){ setTimeout(function(){ setW('w4'); }, 1800); setTimeout(function(){ setW('w8'); }, 3600); } } }, .4);
}

/* ---------- GROWTH PLAN BUILDER ---------- */
var plan = $('#planBuilder');
if (plan){
  var sel = { type: null, goal: null, budget: null };
  var S = {
    pb: ['Personal branding', 'personal-branding.html', 'Become the trusted face of your field, so enquiries arrive already warm.'],
    pm: ['Performance marketing', 'performance-marketing.html', 'Meta & Google Ads built around your cost per lead, for enquiries now.'],
    ls: ['Local SEO', 'local-seo-gwalior.html', 'Rank in the Google map pack when your city searches for what you sell.'],
    cw: ['Content & web', 'content-video-production.html', 'Reels, shoots and a fast website that make you look like the premium choice.']
  };
  var GOAL = { now: 'pm', expert: 'pb', maps: 'ls', premium: 'cw' };
  var TYPE = { clinic: ['ls', 'pb'], coach: ['pb', 'cw'], local: ['ls', 'pm'], founder: ['pb', 'cw'], other: ['cw', 'ls'] };
  var build = function(){
    var out = $('#planOut'), cta = $('#planCta');
    if (!sel.type || !sel.goal || !sel.budget){ out.innerHTML = '<p class="empty">Answer the three questions and your plan appears here, instantly.</p>'; cta.href = wa('Hi Hindulze, I want a growth plan.'); return; }
    var order = [GOAL[sel.goal]].concat(TYPE[sel.type]).filter(function(v, i, a){ return a.indexOf(v) === i; });
    if (sel.budget === 'low') order = order.filter(function(k){ return k !== 'pm'; }).slice(0, 2);
    else if (sel.budget === 'mid') order = order.slice(0, 2);
    else if (order.indexOf('pm') < 0) order.push('pm');
    out.innerHTML = '<ol>' + order.map(function(k, i){ var s = S[k]; return '<li style="animation-delay:' + (i * .1) + 's"><span class="k">0' + (i + 1) + '</span><div><b><a href="' + s[1] + '" style="color:inherit">' + s[0] + '</a></b><small>' + s[2] + '</small></div></li>'; }).join('') + '</ol>' + (sel.budget === 'low' ? '<p class="empty" style="font-size:14px">Tip: with a smaller budget, start with organic growth and add ads once content is working.</p>' : '');
    var labels = function(g){ var b = $('.opt[aria-pressed=true]', $('[data-q="' + g + '"]', plan)); return b ? b.textContent : ''; };
    cta.href = wa('Hi Hindulze! Business: ' + labels('type') + '. Goal: ' + labels('goal') + '. Budget: ' + labels('budget') + '. Suggested plan: ' + order.map(function(k){ return S[k][0]; }).join(' + ') + '. Can we talk?');
  };
  $$('.pq', plan).forEach(function(q){ $$('.opt', q).forEach(function(o){ o.addEventListener('click', function(){ $$('.opt', q).forEach(function(x){ x.setAttribute('aria-pressed', x === o); }); sel[q.dataset.q] = o.dataset.v; build(); }); }); });
  build();
}

/* ---------- live reel editor ---------- */
var editor = $('#editor');
if (editor){
  var scenes = $$('.scene', editor), clips = $$('.lane.v1 .clip', editor), lanes = $('#lanes'), head = $('#playhead'), cap = $('#caption');
  var CUTS = [0, .12, .5, .78, 1], LABELS = ['HOOK', 'TALKING HEAD', 'B-ROLL', 'CTA'];
  var NOW = ['Hook in the first 3 seconds', 'Founder on camera + Hinglish captions', 'Cinematic b-roll + motion graphics', 'One clear call to action'];
  var CAPS = ['Aapka business', 'accha hai,', 'par <span class="hl">dikhta</span>', 'nahi.', "Let's <span class=\"hl\">fix</span> that."];
  var LEN = 16000, t = 0, playing = false, last = 0, scene = -1, autoPaused = false;
  var wave = $('#wave'), wb = ''; for (var i = 0; i < 90; i++) wb += '<i style="height:' + (20 + 60 * Math.abs(Math.sin(i * .7) * Math.cos(i * .23))) + '%"></i>';
  wave.innerHTML = wb; var wbars = $$('i', wave);
  var renderEd = function(){
    var p = t / LEN; head.style.left = (36 + (lanes.clientWidth - 36) * p) + 'px';
    var sec = p * 60, s = Math.floor(sec), f = Math.floor((sec - s) * 25);
    $('#tc').textContent = '00:00:' + String(s).padStart(2, '0') + ':' + String(f).padStart(2, '0');
    var si = 3; for (var k = 0; k < 4; k++){ if (p >= CUTS[k] && p < CUTS[k + 1]){ si = k; break; } }
    if (si !== scene){ scene = si; scenes.forEach(function(el, j){ el.classList.toggle('on', j === si); }); clips.forEach(function(el, j){ el.classList.toggle('active', j === si); }); $('#sceneLabel').textContent = LABELS[si]; $('#nowLabel').textContent = NOW[si]; }
    if (si === 1){ var lp = (p - CUTS[1]) / (CUTS[2] - CUTS[1]), n = Math.min(CAPS.length, Math.floor(lp * CAPS.length * 1.15) + 1), html = CAPS.slice(Math.max(0, n - 3), n).join(' '); if (cap.innerHTML !== html) cap.innerHTML = html; }
    if (playing) wbars.forEach(function(b){ if (Math.random() < .25) b.style.height = (15 + Math.random() * 80) + '%'; });
  };
  var loop = function(now){ if (!playing || !editor.isConnected){ playing = false; return; } t += now - last; last = now; if (t >= LEN) t = 0; renderEd(); requestAnimationFrame(loop); };
  var setPlay = function(on){ playing = on; editor.classList.toggle('playing', on); $('#edState').textContent = on ? 'PLAYING' : 'PAUSED'; $('#icPlay').style.display = on ? 'none' : ''; $('#icPause').style.display = on ? '' : 'none'; $('#playBtn').setAttribute('aria-label', on ? 'Pause' : 'Play'); if (on){ last = performance.now(); requestAnimationFrame(loop); } };
  $('#playBtn').addEventListener('click', function(){ autoPaused = false; setPlay(!playing); });
  $('#playBig').addEventListener('click', function(){ setPlay(true); });
  $('#restartBtn').addEventListener('click', function(){ t = 0; renderEd(); setPlay(true); });
  lanes.addEventListener('click', function(e){ var r = lanes.getBoundingClientRect(); t = Math.max(0, Math.min(.999, (e.clientX - r.left - 36) / (r.width - 36))) * LEN; renderEd(); });
  addEventListener('resize', renderEd); renderEd();
  inView(editor, function(v){ if (v && !mobile && !reduce && !playing && (t === 0 || autoPaused)){ autoPaused = false; setPlay(true); } if (!v && playing){ autoPaused = true; setPlay(false); } }, .45);
}

/* ---------- tabs (industries, toolkit) ---------- */
$$('.tabs-ui').forEach(function(ui){
  var bs = $$('.tab-b', ui), ps = $$('.tab-p', ui);
  var set = function(i){ bs.forEach(function(b, j){ b.classList.toggle('on', i === j); b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; }); ps.forEach(function(p, j){ p.hidden = i !== j; if (i === j){ p.classList.remove('swapin'); void p.offsetWidth; p.classList.add('swapin'); } }); };
  bs.forEach(function(b, i){ b.addEventListener('click', function(){ set(i); }); b.addEventListener('keydown', function(e){ var k = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (k){ e.preventDefault(); var n = (i + k + bs.length) % bs.length; set(n); bs[n].focus(); } }); });
});
onScroll();
}
/* ---------- start (intro loader on first visit, curtain lift) ---------- */
var curtain = $('#curtain'), loader = $('#loader');
function reveal(){ setTimeout(function(){ document.body.classList.add('ready'); $$('.split-h1').forEach(function(h){ h.classList.add('go'); }); }, reduce ? 0 : 60); }
function lift(){ if (curtain) curtain.className = 'curtain up'; }
window.hindulzeRefreshPage = function(){ initPage(); reveal(); };
if (loader && !mobile && !reduce && !store.get('hz-intro')){
  store.set('hz-intro', '1'); lift();
  var t0 = performance.now(), dur = 1600;
  var step = function(t){
    var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    $('#loadNum').textContent = Math.round(e * 100); $('#loadBar').style.transform = 'scaleX(' + e + ')';
    if (p < 1) requestAnimationFrame(step);
    else setTimeout(function(){ loader.classList.add('out'); reveal(); setTimeout(function(){ loader.remove(); }, 1100); }, 200);
  };
  requestAnimationFrame(step);
} else {
  if (loader) loader.remove();
  requestAnimationFrame(lift); reveal();
}
addEventListener('pageshow', function(e){ if (e.persisted) lift(); });

/* ---------- navigation ----------
   On the live website every menu item is a normal link to its own page (best for Google).
   When the site is shown inside another page (a preview frame), pages are loaded in place
   instead, so every menu item still works. */
var embedded = (function(){ try { return window.self !== window.top; } catch(e){ return true; } })();
var current = document.body.getAttribute('data-page') || 'index.html', busy = false, quietHash = false;
var isInternal = function(href){ return href && !/^(mailto:|tel:|https?:|\/\/|javascript:)/i.test(href) && /\.html(#.*)?$/i.test(href); };
function scrollToAnchor(id){ var el = id && document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
function closeMenu(){ if (mm && mm.classList.contains('open')){ mm.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; } $$('.dd').forEach(function(d){ d.classList.remove('open'); }); }
function loadPage(href, push){
  var file = href.split('#')[0] || current, anchor = href.indexOf('#') > -1 ? href.split('#')[1] : '';
  if (file === current){ closeMenu(); if (anchor) scrollToAnchor(anchor); else scrollTo(0, 0); return; }
  if (busy) return; busy = true; closeMenu();
  if (curtain && !reduce){ curtain.className = 'curtain reset'; void curtain.offsetWidth; curtain.className = 'curtain down'; }
  var minWait = new Promise(function(r){ setTimeout(r, reduce ? 0 : 480); });
  Promise.all([fetch(file, { credentials: 'same-origin' }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.text(); }), minWait]).then(function(res){
    var doc = new DOMParser().parseFromString(res[0], 'text/html'), nm = doc.getElementById('main');
    if (!nm) throw new Error('no main');
    document.getElementById('main').replaceWith(document.importNode(nm, true));
    document.title = doc.title;
    var nl = doc.querySelector('.nav-links'), ml = doc.getElementById('mobileMenu');
    if (nl) $('.nav-links').innerHTML = nl.innerHTML;
    if (ml) mm.innerHTML = ml.innerHTML;
    bindDropdowns();
    current = file; document.body.setAttribute('data-page', file);
    if (push){ quietHash = true; location.hash = 'p-' + file.replace(/\.html$/, ''); }
    document.body.classList.remove('ready');
    scrollTo(0, 0);
    initPage(); reveal();
    if (anchor) setTimeout(function(){ scrollToAnchor(anchor); }, 350);
    lift(); busy = false;
  }).catch(function(){ busy = false; location.href = href; setTimeout(lift, 2500); });
}
document.addEventListener('click', function(e){
  var a = e.target.closest && e.target.closest('a');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.target === '_blank') return;
  var href = a.getAttribute('href') || '';
  if (href.charAt(0) === '#'){
    if (href.length > 1 && document.getElementById(href.slice(1))){ e.preventDefault(); closeMenu(); scrollToAnchor(href.slice(1)); }
    return;
  }
  if (!isInternal(href)) return;
  e.preventDefault();
  if (embedded){ loadPage(href, true); return; }
  var file = href.split('#')[0];
  if (file === current){ closeMenu(); var an = href.split('#')[1]; if (an) scrollToAnchor(an); else scrollTo(0, 0); return; }
  if (curtain && !reduce){ curtain.className = 'curtain reset'; void curtain.offsetWidth; curtain.className = 'curtain down'; }
  setTimeout(function(){ location.href = href; }, reduce ? 0 : 480);
  setTimeout(lift, 3000);
});
if (embedded){
  var fromHash = function(){
    if (quietHash){ quietHash = false; return; }
    var m = /^#p-([a-z0-9-]+)$/i.exec(location.hash);
    var target = m ? m[1] + '.html' : null;
    if (target && target !== current) loadPage(target, false);
    else if (!m && location.hash === '' && current !== (document.body.getAttribute('data-first') || current)) loadPage(document.body.getAttribute('data-first'), false);
  };
  document.body.setAttribute('data-first', current);
  addEventListener('hashchange', fromHash);
  if (/^#p-/.test(location.hash)) fromHash();
}

})();
