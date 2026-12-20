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
  document.querySelector('#calc-go').onclick = () => {
    const input = document.querySelector('#calc-days')
    const days = Math.min(14, Math.max(1, Math.round(Number(input.value) || 3)))
    input.value = days
    const weather = document.querySelector('#calc-weather').value
    const c = document.querySelector('#calc-wash').checked ? Math.min(days, 3) : days
    const n = [c + (weather === 'hot' ? 1 : 0), Math.max(1, Math.ceil(c / 2)), c + 1, c + 1 + (weather === 'rain' ? 1 : 0)]
    if (qty.length === 4) {
      qty.forEach((box, i) => { box.value = n[i] })
      qty[0].dispatchEvent(new Event('input', { bubbles: true }))
    }
    document.querySelector('#calc-out').textContent = th
      ? 'เติมแล้ว: เสื้อ ' + n[0] + ' ตัว, กางเกงหรือกระโปรง ' + n[1] + ' ตัว, ชุดชั้นใน ' + n[2] + ' ชุด, ถุงเท้า ' + n[3] + ' คู่\nของเพิ่มที่ควรนึกถึง: ' + extra[weather]
      : 'Filled in: ' + n[0] + ' tops, ' + n[1] + ' trousers or skirts, ' + n[2] + ' sets of underwear, ' + n[3] + ' pairs of socks.\nAlso think about: ' + extra[weather] + '.'
  }
  calc.hidden = false
}
