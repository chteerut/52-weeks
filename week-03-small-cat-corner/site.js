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

const picture = document.querySelector('#cat-loop')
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

;(()=>{
 const section=document.getElementById('check')
 if(!section)return
 const key='check-v1',boxes=[...section.querySelectorAll('input')]
 const status=section.querySelector('[role=status]')
 function update(){
   const ticks=boxes.map(box=>box.checked)
   status.textContent=status.dataset.format.replace('{n}',ticks.filter(Boolean).length)
   try{sessionStorage.setItem(key,JSON.stringify(ticks))}catch{}
 }
 let saved
 try{saved=JSON.parse(sessionStorage.getItem(key))}catch{}
 boxes.forEach((box,i)=>{
   box.checked=saved?.[i]===true
   box.hidden=false
   box.addEventListener('change',update)
 })
 section.querySelector('.tick-actions').hidden=false
 section.querySelector('button').onclick=()=>{boxes.forEach(box=>box.checked=false);update()}
 update()
})()

;(()=>{
 const root=document.querySelector('.kitty')
 if(!root)return
 const pads=root.querySelector('.pads'), status=root.querySelector('[role=status]'), fallback=status.textContent
 const [start,...rest]=pads.children
 rest.forEach(b=>b.hidden=true)
 pads.hidden=false
 status.textContent=status.dataset.ready
 start.onclick=async()=>{
   start.disabled=true
   try{await (await import('./play.js')).default(root)}
   catch(error){pads.hidden=true;status.textContent=fallback}
 }
})()
