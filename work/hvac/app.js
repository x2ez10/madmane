// термостат управляет всей страницей: цвет, заслонки, потоки воздуха, заголовок и заявка
const $ = s => document.querySelector(s), root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches
const STOPS = [[45, 126, 196, 240], [60, 200, 226, 238], [71, 239, 237, 228], [82, 250, 178, 116], [99, 255, 92, 40]]
const SAY = { cold: ['No heat?', 'Tell us what the furnace is doing. We will find a tech for today.', 'Get heat back', 'No heat'], ok: ['Feels right.', 'Keep it that way with a tune-up in spring and fall.', 'Book a tune-up', 'Tune-up'], hot: ['No cool air?', 'Tell us what the AC is doing. We will find a tech for today.', 'Get cool air back', 'No cooling'] }
const range = $('#t'), num = $('#num b'); let T = 72, goal = 72, mode = '', job = ''
const color = t => { const i = Math.max(1, STOPS.findIndex(s => t <= s[0])), a = STOPS[i - 1], b = STOPS[i], k = (t - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * k)) }
const force = () => Math.min(1, Math.abs(T - 71) / 24)
function paint() {
  num.textContent = Math.round(T); root.style.setProperty('--c', `rgb(${color(T)})`); root.style.setProperty('--a', (.15 + force() * .85).toFixed(3))
  const m = T < 62 ? 'cold' : T > 77 ? 'hot' : 'ok'
  if (m !== mode) { mode = m; const [h, p, b, j] = SAY[m]; $('#h').textContent = h; $('#p').textContent = p; const a = $('#cta'); a.textContent = b; a.dataset.job = j }
}
const set = v => { goal = Math.min(99, Math.max(45, v)); range.value = Math.round(goal); range.setAttribute('aria-valuetext', Math.round(goal) + ' degrees'); if (still) { T = goal; paint() } }
range.addEventListener('input', () => { touched = true; set(+range.value) }); let touched = false
// цифру тоже можно тянуть
const N = $('#num'); let from = null
N.addEventListener('pointerdown', e => { from = [e.clientX, goal]; touched = true; N.setPointerCapture(e.pointerId) }); N.addEventListener('pointermove', e => from && set(from[1] + (e.clientX - from[0]) / innerWidth * 70)); for (const n of ['pointerup', 'pointercancel']) N.addEventListener(n, () => from = null)

// воздух из заслонок
const cv = $('#air'), x = cv.getContext('2d'); let W, H, P = [], on = true, last = 0
const size = () => { const d = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); P = Array.from({ length: W < 700 ? 46 : 110 }, () => ({ x: Math.random() * W, y: Math.random() * H, l: 40 + Math.random() * 150, v: .5 + Math.random(), s: Math.random() * 9 })) }
function air(dt, t) {
  x.clearRect(0, 0, W, H); const f = force(), dir = T > 71 ? 1 : -1; if (f < .04) return
  x.lineWidth = 2; x.lineCap = 'round'
  for (const p of P) {
    p.y += p.v * (120 + 900 * f) * dt; if (p.y - p.l > H) { p.y = 150; p.x = Math.random() * W }
    const w = y => p.x + Math.sin(y / 130 + p.s + t * 1.4) * (6 + 22 * f) * (dir > 0 ? 1.5 : .5), top = Math.max(158, p.y - p.l * (.4 + f)); if (p.y < 160) continue
    const g = x.createLinearGradient(0, top, 0, p.y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${.85 * f})`); x.strokeStyle = g; x.beginPath(); x.moveTo(w(top), top)
    for (let y = top; y <= p.y; y += 14) x.lineTo(w(y), y); x.stroke()
  }
}
function frame(now) { if (!on) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (Math.abs(goal - T) > .01) { T += (goal - T) * (1 - Math.exp(-7 * dt)); paint() } air(dt, now / 1000); requestAnimationFrame(frame) }
size(); paint(); addEventListener('resize', size)
if (!still) { requestAnimationFrame(frame); new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(frame) } }).observe($('.hero')); setTimeout(() => touched || set(91), 900) }
new IntersectionObserver(([e]) => $('.bar').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('.hero'))

// заявка
const opts = (id, name, list) => $(id).innerHTML = list.map((t, i) => `<label><input type="radio" name="${name}" value="${t}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')
opts('#jobs', 'j', ['No cooling', 'No heat', 'Strange noise', 'Tune-up', 'New system']); opts('#when', 'w', ['As soon as possible', 'This afternoon', 'Tomorrow morning', 'This week'])
$('#cta').addEventListener('click', e => { const r = [...document.querySelectorAll('[name=j]')].find(i => i.value === e.currentTarget.dataset.job); if (r) r.checked = true })
$('#f').addEventListener('submit', e => { e.preventDefault(); const d = new FormData(e.target); $('#ok').textContent = `${d.get('j')}, ${d.get('w').toLowerCase()}. This is a demo: the company is fictional and nothing was sent.` })
// рассрочка: обычный аннуитет
const pay = () => { const s = +$('#price').value, n = +$('#mon').value, r = .099 / 12; $('#sum').textContent = '$' + Math.round(s * r / (1 - (1 + r) ** -n)); $('#pv').textContent = '$' + s.toLocaleString('en-US'); $('#mv').textContent = n + ' months' }
for (const i of ['#price', '#mon']) $(i).addEventListener('input', pay); pay()
window.demo = set
