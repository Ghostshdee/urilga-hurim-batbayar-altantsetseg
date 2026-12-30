// Зочин бүр нээж чадах уу, хариу нь үнэнээ хэлж байна уу: node tests/dugtui.mjs  (гаднын бүх хүсэлтийг хаана)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'C:/Users/dulgu/Desktop/Claude/Dokay-AI-Office/node_modules/playwright');
const html = fs.readFileSync(path.resolve(import.meta.dirname, '../index.html'), 'utf8'); let mode = 200, got = [], n = 0; const T = (v, m) => { assert.ok(v, m); n++; };
const srv = http.createServer((q, r) => { if (q.url !== '/irts') { r.setHeader('Content-Type', 'text/html; charset=utf-8'); r.end(q.url.startsWith('/real') ? html.replace('demo: { on: true', 'demo: { on: false').replace('endpoint: null,', q.url.includes('none') ? 'endpoint: null,' : 'endpoint: "/irts",').replace('phone: ""', 'phone: "9911-2233"') : html); return; }
  let b = ''; q.on('data', c => { b += c; }).on('end', () => { got.push(JSON.parse(b)); if (mode === 'cut') { q.socket.destroy(); return; } setTimeout(() => r.writeHead(mode).end(), 120); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const O = `http://127.0.0.1:${srv.address().port}`, b = await chromium.launch();
const open = async (u = '/', o = {}) => { const c = await b.newContext({ viewport: { width: 390, height: o.h || 780 }, isMobile: true, hasTouch: true, reducedMotion: o.still ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.E = []; p.out = []; p.on('pageerror', e => p.E.push(e.message)); p.on('console', m => { if (/Сараа|ерөөл/.test(m.text())) p.E.push('консолд нэр: ' + m.text()); }); await p.route(x => x.origin !== O, r => { p.out.push(r.request().url()); return r.abort(); }); if (o.init) await p.addInitScript(o.init); await p.goto(O + u); await p.waitForTimeout(200); return p; };
const seen = p => p.evaluate(() => [...document.querySelectorAll('#invite .reveal')].filter(e => +getComputedStyle(e).opacity < .99).length), done = async (p, m) => { T(!p.E.length, `${m}: алдаагүй (${p.E})`); await p.context().close(); };
const isOpen = p => p.evaluate(() => getComputedStyle(document.querySelector('#envelope-screen')).display === 'none' && !document.body.classList.contains('locked'));

{ // ердийн зам, гаднын юу ч ирэхгүй
  const p = await open(); T(p.out.every(u => /fonts\.g/.test(u)), 'зөвхөн фонт гаднаас: ' + p.out); T(!await isOpen(p) && await p.textContent('#card-names') === 'Батбаяр & Алтанцэцэг', 'дугтуй хаалттай, нэр бичигдсэн');
  await p.click('#seal', { force: true }); await p.waitForTimeout(1500); T(!await isOpen(p), 'хөдөлгөөн явж байна'); await p.waitForTimeout(2300); T(await isOpen(p), 'дугтуй нээгдэж, гүйлгээ чөлөөлөгдсөн'); await p.waitForTimeout(2300);
  for (const id of ['#host-1', '#ev-date', '#venue-name', '#schedule', '#countdown', '#close-names']) T((await p.textContent(id)).trim().length > 2, id + ' бөглөгдсөн'); T(await seen(p) > 5, 'доод хэсгүүд гүйлгэхэд гарна');
  for (let y = 0; y < 5200; y += 500) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(90); } await p.waitForTimeout(1300); T(await seen(p) === 0, 'бүх хэсэг харагдсан'); T(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'хэвтээ гүйлгээгүй');
  await p.locator('[data-attend=no]').click(); await p.waitForTimeout(600); T(await p.locator('#count-wrap').evaluate(e => e.offsetHeight === 0 && e.inert), '«Ирж чадахгүй» — тоо нуугдана'); await p.locator('[data-attend=yes]').click(); await p.waitForTimeout(600); T(await p.locator('#count-wrap').evaluate(e => e.offsetHeight > 60 && !e.inert), 'буцаад гарна'); await p.click('#cnt-plus'); T(await p.textContent('#cnt-val') === '2', 'хүний тоо');
  await p.click('#rsvp-send'); T(await p.textContent('#rsvp-error') === 'Нэрээ бичнэ үү', 'нэргүй'); await p.fill('#g-name', 'Сараа'); await p.click('#rsvp-send'); await p.waitForTimeout(700); T(/жишээ урилга/.test(await p.textContent('#success-text')) && await p.textContent('#success-title') === 'Ингэж харагдана' && !got.length, 'жишээ гэдгээ хэлнэ'); await done(p, 'ердийн');
}
for (const [m, o] of [['хөдөлгөөн багасгасан', { still: true }], ['animate() байхгүй хуучин хөтөч', { init: 'delete Element.prototype.animate; delete window.IntersectionObserver;' }], ['өндөр дэлгэц', { h: 1700 }]]) {
  const p = await open('/', o); if (!o.still) await p.click('#seal', { force: true }); await p.waitForTimeout(o.h ? 5200 : 1400); T(await isOpen(p), m + ': нээгдэнэ'); await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(1500); T(await seen(p) === 0, `${m}: бүгд харагдана (${await seen(p)})`); await p.fill('#g-name', 'Сараа'); await p.click('#rsvp-send'); await p.waitForTimeout(700); T(await p.locator('#rsvp-success').isVisible(), m + ': хариу'); await done(p, m);
}
for (const [m, u] of [[200, '/real'], [500, '/real'], ['cut', '/real'], ['none', '/real?none']]) { // жинхэнэ урилга
  mode = m; got = []; const p = await open(u, { still: true }); await p.fill('#g-name', ' Сараа '); await p.fill('#g-wish', 'ерөөл'); await p.click('#cnt-plus'); await p.evaluate(() => { const s = document.querySelector('#rsvp-send'); s.click(); s.click(); }); await p.waitForTimeout(500);
  if (m === 200) { T(await p.textContent('#success-title') === 'Хүлээж авлаа' && await p.locator('#rsvp-success').isVisible(), 'хүрсэн үед амжилт'); T(got.length === 1 && got[0].name === 'Сараа' && got[0].guests === 2 && got[0].wish === 'ерөөл' && got[0].attending === 'yes', 'нэг л удаа, бүтэн: ' + JSON.stringify(got)); }
  else { T(/илгээгдсэнгүй|боломжгүй/.test(await p.textContent('#rsvp-error')) && !await p.locator('#rsvp-success').isVisible(), m + ': худал амжилтгүй'); T(await p.inputValue('#g-wish') === 'ерөөл' && await p.locator('#rsvp-send').isEnabled() && await p.getAttribute('#rsvp-call', 'href') === 'tel:99112233' && await p.locator('#rsvp-call').isVisible(), m + ': бичсэн нь хэвээр, утас гарна'); }
  await done(p, 'жинхэнэ ' + m);
}
{ // гар, дэлгэц уншигч: дугтуй хаалттай үед доорх хэсэг рүү орохгүй, нээгдмэгц нэрнээс үргэлжилнэ
  const p = await open(); let inside = 0; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); inside += await p.evaluate(() => +document.querySelector('#invite').contains(document.activeElement)); }
  T(!inside, 'хаалттай үед доорх товч сонгогдохгүй'); await p.click('#seal', { force: true }); await p.waitForTimeout(3900);
  T(await p.evaluate(() => document.activeElement.tagName === 'H1' && !document.querySelector('#invite').inert), 'нээгдмэгц нэр дээр'); await p.locator('[data-attend=no]').click();
  T(await p.evaluate(() => [...document.querySelectorAll('[data-attend]')].map(e => e.getAttribute('aria-pressed')).join()) === 'false,true', 'сонгосон хариулт мэдэгдэнэ'); await done(p, 'гар');
}
{ // хамгийн урт нэр, хамгийн нарийн утас
  const p = await open('/?n1=' + encodeURIComponent('Энхбаярмагнайцэцэгмаа ээ') + '&n2=' + encodeURIComponent('Мөнхцэцэгбаярмаагийнхан'), { still: true }); await p.setViewportSize({ width: 320, height: 568 }); await p.waitForTimeout(300);
  T(await p.evaluate(() => ['#host-1', '#host-2'].every(q => { const r = document.querySelector(q).getBoundingClientRect(), e = document.querySelector(q); return r.left >= 0 && r.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1; }) && document.documentElement.scrollWidth <= innerWidth), 'урт нэр 320 px-д багтана'); await done(p, 'урт нэр');
}
await b.close(); srv.close(); console.log(`dugtui: ${n} шалгалт тэнцэв`);
