(() => {
  const lines = [...document.querySelectorAll('.line')]
  const words = lines.map(line => line.querySelector('.word'))
  function adjustType() {
    const sizes = words.map(word => {
      const room = word.parentElement.clientWidth
      const natural = word.offsetWidth / parseFloat(getComputedStyle(word).fontSize)
      return room / natural * .977
    })
    words.forEach((word,index) => {
      if (sizes[index] > 0) word.style.setProperty('--fit', sizes[index].toFixed(2) + 'px')
    })
  }
  adjustType()
  document.fonts.ready.then(adjustType)
  window.addEventListener('resize', adjustType)

  function setOpen(line, open) {
    line.setAttribute('aria-expanded', String(open))
    document.getElementById(line.getAttribute('aria-controls')).inert = !open
  }
  for (const line of lines) {
    line.addEventListener('click', () => {
      const expand = line.getAttribute('aria-expanded') === 'false'
      for (const item of lines) setOpen(item, item === line && expand)
    })
  }

  const menu = document.querySelector('[data-menu]')
  const sections = document.getElementById('sections')
  menu.addEventListener('click', () => {
    sections.showModal()
    menu.setAttribute('aria-expanded','true')
    sections.querySelector('[data-dismiss]').focus()
    sections.scrollTop=0
  })
  sections.addEventListener('close', () => menu.setAttribute('aria-expanded','false'))
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.querySelector('[data-dismiss]').addEventListener('click',()=>dialog.close())
    dialog.addEventListener('click', e=>{
      if(e.target.closest('a')) dialog.close()
    })
    window.addEventListener('pagehide',()=>{if(dialog.open) dialog.close()})
  })
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
    const active = lines.find(line => line.getAttribute('aria-expanded') === 'true')
    if (!active) return
    setOpen(active, false)
    active.focus()
  })
  const switches = [...document.querySelectorAll('[data-audience]')]
  for (const button of switches) {
    button.addEventListener('click',()=>{
      const open=button.getAttribute('aria-pressed')!=='true'
      switches.forEach(candidate=>{
        const chosen=candidate===button&&open
        candidate.setAttribute('aria-pressed',String(chosen))
        document.getElementById(candidate.getAttribute('aria-controls')).hidden=!chosen
      })
    })
  }
  const archive = document.querySelector('[data-search]')
  if (archive) {
    const category=document.querySelector('[name="category"]')
    const records=[...document.querySelectorAll('.record')]
    const clean=text=>text.trim().toLowerCase().replaceAll('ё','е')
    function search(){
      let total=0
      for(const row of records){
        const matched=clean(row.querySelector('b').textContent).includes(clean(archive.value))
        row.hidden=!(matched&&(!category.value||category.value===row.dataset.category))
        if(!row.hidden)total++
      }
      document.querySelector('[data-total]').textContent=total?`В архиве ${total}`:'Совпадений нет. Измените условия поиска.'
    }
    archive.addEventListener('input',search)
    category.addEventListener('change',search)
    document.querySelector('[data-clear]').addEventListener('click',()=>{
      archive.value=category.value=''
      search()
      archive.focus()
    })
    window.addEventListener('pageshow',search)
  }
  const box=document.querySelector('[data-lightbox]')
  if (box) {
    const photos=[...document.querySelectorAll('[data-photo]')]
    const viewer=box.querySelector('.viewer')
    let current=0
    function show(i){
      current=(i+photos.length)%photos.length
      const slide=photos[current].querySelector('img').cloneNode()
      slide.loading='eager'
      viewer.replaceChildren(slide)
      box.querySelector('p').textContent=`${current+1} / ${photos.length} · ${slide.alt}`
    }
    photos.forEach((opener,index)=>opener.addEventListener('click',()=>{
      show(index)
      box.showModal()
    }))
    box.querySelector('[data-next]').addEventListener('click',()=>show(current+1))
    box.querySelector('[data-prev]').addEventListener('click',()=>show(current-1))
    box.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      show(current+(e.key==='ArrowRight'?1:-1))
    })
    let start=null
    viewer.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      start={x:e.clientX,y:e.clientY,id:e.pointerId}
      viewer.setPointerCapture(e.pointerId)
    })
    viewer.addEventListener('lostpointercapture',()=>{start=null})
    viewer.addEventListener('pointerup',e=>{
      if(start?.id!==e.pointerId)return
      const dx=e.clientX-start.x,dy=e.clientY-start.y
      start=null
      if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.3))show(current+(dx<0?1:-1))
    })
  }

})()
