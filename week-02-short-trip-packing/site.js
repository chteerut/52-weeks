/* AI badge — tap toggle + Escape. ~0.6 KB, no dependencies. Spec: spec.md */
(function () {
  function closeAll(except) {
    var open = document.querySelectorAll('.ai-badge[data-open]');
    for (var i = 0; i < open.length; i++) {
      if (open[i] !== except) open[i].removeAttribute('data-open');
    }
  }
  document.addEventListener('click', function (e) {
    var badge = e.target.closest ? e.target.closest('.ai-badge') : null;
    closeAll(badge);
    if (!badge) return;
    e.preventDefault();
    e.stopPropagation();
    badge.removeAttribute('data-dismissed');
    if (badge.hasAttribute('data-open')) badge.removeAttribute('data-open');
    else badge.setAttribute('data-open', '');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeAll(null);
    var badges = document.querySelectorAll('.ai-badge:hover, .ai-badge:focus-visible');
    for (var i = 0; i < badges.length; i++) badges[i].setAttribute('data-dismissed', '');
  });
  function left(e) {
    var b = e.target.closest ? e.target.closest('.ai-badge') : null;
    return b && !(e.relatedTarget && b.contains(e.relatedTarget)) ? b : null;
  }
  document.addEventListener('mouseout', function (e) {
    var b = left(e);
    if (b) b.removeAttribute('data-dismissed');
  });
  document.addEventListener('focusout', function (e) {
    var b = left(e);
    if (b) { b.removeAttribute('data-dismissed'); b.removeAttribute('data-open'); }
  });
})();

const picture = document.querySelector('#trip-loop')
const toggle = document.querySelector('#pause')
if (picture && toggle) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const source = picture.querySelector('source')
  const image = picture.querySelector('img')
  const stillAlt = image.alt
  const loop = image.dataset.loop
  const poster = source.getAttribute('srcset')
  function setPlaying(playing) {
    toggle.setAttribute('aria-pressed', String(playing))
    image.alt = playing ? image.dataset.motion : stillAlt
    image.src = playing ? loop : poster
    toggle.textContent = document.documentElement.lang === 'en' ? (playing ? 'Pause animation' : 'Play animation') : playing ? 'หยุดภาพ' : 'เล่นภาพ'
    toggle.hidden = reduced.matches
  }
  toggle.onclick = () => setPlaying(image.getAttribute('src') !== loop)
  const auto = () => !reduced.matches && matchMedia('(min-width: 601px)').matches
  reduced.addEventListener('change', () => setPlaying(auto()))
  window.addEventListener('load', () => {
    toggle.hidden = reduced.matches
    if (auto()) setPlaying(true)
  }, { once: true })
  image.addEventListener('error', () => {
    if (image.getAttribute('src') === loop) {
      setPlaying(false)
      toggle.hidden = true
    }
  })
}
const printButton = document.querySelector('#print-sheet')
if (printButton) {
  printButton.hidden = false
  printButton.onclick = () => window.print()
}
const list = document.querySelector('.pack-zones')
if (list) {
  const boxes = [...list.querySelectorAll('[type=checkbox]')]
  const counts = [...list.querySelectorAll('[type=number]')]
  const status = document.querySelector('#pack-status')
  const reset = document.querySelector('#clear')
  function update() {
    const total = boxes.filter(box => box.checked).length
    status.textContent = document.documentElement.lang === 'th'
      ? 'เช็กแล้ว '+total+' / '+boxes.length+' รายการ'
      : total+' / '+boxes.length+' packed'
    document.querySelector('progress').value = total
    try { sessionStorage.setItem('packing-v1',JSON.stringify([...boxes.map(b=>b.checked),...counts.map(c=>c.value)])) } catch {}
  }
  function restore(){
    try {
      const values = JSON.parse(sessionStorage.getItem('packing-v1'))
      if (values) {
        boxes.forEach((b,i)=>b.checked=!!values[i])
        counts.forEach((c,i)=>c.value=values[i+boxes.length]||'')
      }
    } catch {}
    update()
  }
  window.addEventListener('pageshow',restore)
  list.addEventListener('input', update)
  // Clear check marks only. Quantities stay available for repacking.
  reset.onclick = () => { boxes.forEach(b=>b.checked=false); update() }
  reset.parentElement.hidden = false
}

// Day 1: clothes count helper. Fills the 4 quantity boxes (tops, bottoms, underwear, socks).
const calc = document.querySelector('#calc')
const zones = document.querySelector('.pack-zones')
if (calc && zones) {
  const qty = [...zones.querySelectorAll('[type=number]')].slice(0, 4)
  const th = document.documentElement.lang === 'th'
  const extra = th
    ? { mild: 'เสื้อคลุมบาง 1 ตัว เผื่อห้องแอร์', hot: 'หมวกหรือร่มกันแดด', cool: 'เสื้อกันหนาวหรือแจ็กเก็ต 1 ตัว', rain: 'ร่มพับหรือเสื้อกันฝน และถุงใส่ของเปียก' }
    : { mild: 'a light layer for air-conditioned rooms', hot: 'a hat or sun umbrella', cool: 'a warm jumper or jacket', rain: 'a folding umbrella or rain jacket, and a bag for wet things' }
  const d = calc.querySelector('#calc-days')
  function run(fill) {
    const days = Math.min(14, Math.max(1, Math.round(Number(d.value) || 3)))
    if (fill) d.value = days
    const w = calc.querySelector('[name=calc-weather]:checked').value
    const c = calc.querySelector('#calc-wash').checked ? Math.min(3, days) : days
    const n = [c + (w === 'hot' ? 1 : 0), Math.ceil(c/2), c+1, c+1+(w === 'rain' ? 1 : 0)]
    if (fill) {
      qty.forEach((box,i) => box.value = n[i])
      qty[0].dispatchEvent(new Event('input',{bubbles:true}))
    }
    const prefix = fill ? (th?'เติมแล้ว: ':'Filled in: ') :
      (th?'ตัวอย่างสำหรับ '+days+' วัน: ':'Suggested for '+days+(days===1?' day: ':' days: '))
    document.querySelector('#calc-out').textContent = prefix + (th
      ? 'เสื้อ '+n[0]+' ตัว, กางเกงหรือกระโปรง '+n[1]+' ตัว, ชุดชั้นใน '+n[2]+' ชุด, ถุงเท้า '+n[3]+' คู่'
      : n[0]+(n[0]===1?' top, ':' tops, ')
        +(n[1]===1?'1 pair of trousers or a skirt, ':n[1]+' trousers or skirts, ')
        +n[2]+' sets of underwear, '+n[3]+' pairs of socks.')
    document.querySelector('#calc-extra').textContent = th ? 'ของเพิ่มที่ควรนึกถึง: '+extra[w] : 'Also think about: '+extra[w]+'.'
    const strip = document.querySelector('#strip')
    strip.replaceChildren()
    function card(title, items, spare=false) {
      const li = document.createElement('li')
      li.className = spare ? 'day spare' : 'day'
      const heading = document.createElement('b')
      heading.textContent = title
      const ul = document.createElement('ul')
      for (const [text,reuse] of items) {
        const row = document.createElement('li')
        row.textContent = text
        if (reuse) row.className = 're'
        ul.append(row)
      }
      li.append(heading,ul)
      strip.append(li)
    }
    const top = th?'เสื้อ 1 ตัว':'1 top'
    const underwear = th?'ชุดชั้นใน 1 ชุด':'1 set of underwear'
    const socks = th?'ถุงเท้า 1 คู่':'1 pair of socks'
    for (let i=1;i<=days;i++) {
      const p = Math.ceil(i/2)
      const pair = th ? (i%2?'กางเกงหรือกระโปรง ตัวที่ '+p:'ตัวที่ '+p+' ใส่ซ้ำ')
        : (i%2?'Trousers or skirt '+p:'Pair '+p+' (wear again)')
      card((th?'วัน ':'Day ')+i,i>c ? [[th?'ใส่ชุดที่ซักแล้ว':'Wear washed clothes',true]]
        : [[top],[pair,i%2===0],[underwear],[socks]])
    }
    const spare = [[underwear],[w==='rain'?(th?'ถุงเท้า 2 คู่':'2 pairs of socks'):socks]]
    if (w==='hot') spare.unshift([top])
    card(th?'เผื่อไว้':'Spare',spare,true)
  }
  calc.querySelectorAll('[data-step]').forEach(button => button.onclick = () => {
    d.value = Math.min(14,Math.max(1,Math.round(Number(d.value)||3)+Number(button.dataset.step)))
    run(false)
  })
  d.onchange = () => {d.value = Math.min(14,Math.max(1,Math.round(Number(d.value)||3)));run(false)}
  calc.addEventListener('input',()=>run(false))
  calc.querySelector('#calc-go').onclick = () => run(true)
  run(false)
  document.querySelector('.counter').hidden = false
}
const tabs = [...document.querySelectorAll('.legs a')]
if (tabs.length) {
  const stops = [...document.querySelectorAll('section[data-leg]')]
  let active
  function markLeg() {
    const current = stops.filter(s=>s.getBoundingClientRect().top <= innerHeight*.32).pop()?.dataset.leg || null
    if (active===current) return
    active=current
    tabs.forEach(t=>t.dataset.leg===current ? t.setAttribute('aria-current','location') : t.removeAttribute('aria-current'))
  }
  addEventListener('scroll',markLeg,{passive:true})
  addEventListener('resize',markLeg)
  markLeg()
}

// House checks are independent of the bag list.
const leave = document.querySelector('#leave')
if (leave) {
  const checks = [...leave.querySelectorAll('input[type=checkbox]')]
  const status = leave.querySelector('#leave-status')
  const clear = leave.querySelector('#leave-clear')
  function renderLeave() {
    const n = checks.filter(box => box.checked).length
    status.textContent = n === checks.length ? status.dataset.done : status.dataset.count.replace('{n}', n)
  }
  function saveLeave() {
    renderLeave()
    try { sessionStorage.setItem('leave-v1', JSON.stringify(checks.map(box => box.checked))) } catch {}
  }
  function restoreLeave() {
    try {
      const saved = JSON.parse(sessionStorage.getItem('leave-v1'))
      if (Array.isArray(saved)) checks.forEach((box,i) => box.checked = saved[i] === true)
    } catch {}
    renderLeave()
    const now = new Date()
    const date = now.getFullYear()*10000 + (now.getMonth()+1)*100 + now.getDate()
    leave.querySelector('#leave-season').hidden = date < 20261222 || date > 20270105
  }
  leave.addEventListener('change', saveLeave)
  clear.onclick = () => {
    checks.forEach(box => box.checked = false)
    saveLeave()
  }
  restoreLeave()
  window.addEventListener('pageshow', restoreLeave)
  clear.hidden = false
  leave.querySelector('.leave-tools').hidden = false
}
