// меню, появление блоков, форма заявки (formsubmit.co -> ceo@madmane.com)
(() => {
  const root = document.documentElement
  root.classList.remove('no-js')

  const btn = document.querySelector('.menu-btn')
  btn.addEventListener('click', () => btn.setAttribute('aria-expanded', root.classList.toggle('open')))
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => root.classList.remove('open')))
  addEventListener('keydown', e => { if (e.key === 'Escape') root.classList.remove('open') })
  addEventListener('click', e => { if (!e.target.closest('.nav, .menu-btn')) root.classList.remove('open') })

  const onScroll = () => root.classList.toggle('scrolled', scrollY > 30)
  addEventListener('scroll', onScroll, { passive: true }); onScroll()

  // первый экран появляется сразу, остальное по прокрутке
  requestAnimationFrame(() => document.querySelectorAll('.hero, .legal').forEach(el => el.classList.add('in')))
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' })
  document.querySelectorAll('.sec:not(.legal) .rise, .sec.rise').forEach(el => io.observe(el))

  document.querySelectorAll('.qa').forEach(d => d.addEventListener('toggle', () => { if (d.open) document.querySelectorAll('.qa[open]').forEach(o => o !== d && (o.open = false)) }))

  const f = document.querySelector('.form')
  if (!f) return
  const say = f.querySelector('[role=status]'), go = f.querySelector('button')
  f.addEventListener('submit', async e => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(f)), c = (d.contact || '').trim()
    if (d._honey) return
    if (/^\S+@\S+\.\S+$/.test(c)) d._replyto = c
    go.disabled = true; say.textContent = f.dataset.wait
    try {
      const r = await fetch(f.action.replace('.co/', '.co/ajax/'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d), signal: AbortSignal.timeout(15000) })
      const j = await r.json()
      if (!r.ok || String(j.success) !== 'true') throw j
      f.classList.add('sent'); say.textContent = f.dataset.ok
    } catch {
      const mail = f.action.split('/').pop(), a = document.createElement('a')
      a.textContent = mail
      a.href = `mailto:${mail}?subject=MADMANE&body=${encodeURIComponent([d.name, d.contact, d.message].filter(Boolean).join('\n'))}`
      say.replaceChildren(f.dataset.bad + ' ', a); go.disabled = false
    }
  })
})()
