'use strict'
// Element-level fit from besaworks/bsy_canvas_web/reference-canvas.js.
// Only scale the keyboard, keeping the preview's own viewport intact.
function rcFit(el) {
    var room = el.parentElement;
    if (!room) return;
    var box = getComputedStyle(room);
    if (box.position === 'static') room.style.position = 'relative';
    var left = parseFloat(box.paddingLeft) || 0;
    var top = parseFloat(box.paddingTop) || 0;
    var roomW = room.clientWidth - left - (parseFloat(box.paddingRight) || 0);
    var roomH = room.clientHeight - top - (parseFloat(box.paddingBottom) || 0);
    if (roomW <= 0 || roomH <= 0) return;
    var design = parseFloat(el.dataset.rcFit);
    var width = design > 0 ? design : roomW;
    el.style.position = 'absolute';
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    el.style.boxSizing = 'border-box';
    el.style.transformOrigin = '0 0';
    if (el.style.width !== width + 'px') el.style.width = width + 'px';
    var height = el.offsetHeight;
    if (!height) return;
    var scale = Math.min(roomW / width, roomH / height);
    if (!(design > 0)) scale = Math.min(1, scale);
    var x = (roomW - width * scale) / 2;
    var y = el.dataset.rcFitAlign === 'top' ? 0 : (roomH - height * scale) / 2;
    el.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
  }

function createKeyboard(toggle){
 const panel=$('keyboard'),keys=$('keys'),notice=$('keyNotice')
 const portrait=matchMedia('(orientation:portrait)')
 const mods=new Set()
 const labels={Backspace:'⌫',Tab:'Tab',CapsLock:'Caps',Delete:'Del',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',' ':'Boşluk',Escape:'Esc',Control:'Ctrl',AltGraph:'AltGr'}
 const shifted=Object.fromEntries([...'"1234567890*-,.<>'].map((k,i)=>[k,[...'é!\'^+%&/()=?_;:><'][i]]))
 const alt={q:'@',e:'€',t:'₺','2':'£','3':'#','4':'$','7':'{','8':'[','9':']','0':'}','*':'\\','-':'|','ü':'~'}
 const special=['Shift','CapsLock','Control','AltGraph','Alt']
 function group(name,rows){
  const block=document.createElement('div')
  block.className=name
  for(const row of rows){
   const line=document.createElement('div')
   for(const key of row){
    const b=document.createElement('button')
    b.dataset.key=key
    b.style.flexGrow=key===' '?6:key.length>1&&!key.startsWith('Arrow')?1.6:1
    if(key.length>1||key===' ')b.className='special'
    line.append(b)
   }
   block.append(line)
  }
  keys.append(block)
 }
 const arrows=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight']
 function build(){
  keys.replaceChildren()
  group('letters',[
   ['Escape',...'"1234567890*-','Backspace'],
   ['Tab',...'qwertyuıopğü',','],
   ['CapsLock',...'asdfghjklşi','Enter'],
   ['Shift',...'<zxcvbnmöç.','Shift'],
   ['Control','Alt',' ','AltGraph',...(portrait.matches?[]:arrows)]
  ])
  if(portrait.matches){
   group('navigation',[['Home','End','Delete'],['/','*','-'],['ArrowUp'],['ArrowLeft','ArrowDown','ArrowRight']])
   group('numbers',[[...'789+'],[...'456'],[...'123','Enter'],['0',',']])
  }else group('numbers',[['Delete','/','*','-'],[...'789+'],[...'456','Home'],[...'123','End'],['0',',','Enter']])
  paint()
  layout()
 }
 function value(b){
  const k=b.dataset.key
  if(k.length!==1||!b.closest('.letters'))return k
  if(mods.has('AltGraph'))return alt[k]||k
  const shift=mods.has('Shift')
  if(shift&&shifted[k])return shifted[k]
  return shift!==mods.has('CapsLock')?k.toLocaleUpperCase('tr'):k
 }
 function paint(){
  for(const b of keys.querySelectorAll('button')){
   const k=b.dataset.key
   b.textContent=labels[k]||value(b)
   if(special.includes(k))b.setAttribute('aria-pressed',mods.has(k))
  }
 }
 function layout(){
  keys.dataset.rcFit=portrait.matches?'810':'1100'
  rcFit(keys)
 }
 new ResizeObserver(layout).observe(panel)
 portrait.addEventListener('change',build)
 build()
 function update(){
  notice.textContent=!frame.hidden&&!siteDocument()?'Farklı kaynaktaki siteye tuş gönderilemiyor.':''
 }
 function show(open){
  panel.hidden=!open
  $('url').inputMode=open?'none':'url'
  toggle.classList.toggle('active',open)
  toggle.setAttribute('aria-expanded',open)
  mods.clear()
  if(open){paint();update();layout()}
 }
 toggle.setAttribute('aria-controls',panel.id)
 function press(b){
  const key=value(b)
  if(special.includes(key)){
   if(mods.has(key))mods.delete(key)
   else mods.add(key)
  }else{
   sendKey(key,b.dataset.key,mods)
   for(const name of mods)if(name!=='CapsLock')mods.delete(name)
  }
  paint()
 }
 // Keep the caret in the preview while operating the keys.
 for(const el of [keys,toggle])el.addEventListener('mousedown',e=>e.preventDefault())
 keys.onclick=e=>{
  const b=e.target.closest('button')
  if(b)press(b)
 }
 return {enable(enabled){toggle.hidden=!enabled;if(!enabled||panel.hidden)show(false)},toggle(){show(panel.hidden)},update}
}

// Follow focus through same-origin frames, including bsy_canvas_web's rc-frame.
function sendKey(key,base,mods){
 let doc=frame.hidden?document:siteDocument()
 if(!doc)return
 let target=frame.hidden?$('url'):doc.activeElement
 while(target){
  if(target.localName==='iframe'){
   doc=target.contentDocument
   if(!doc)return
   target=doc.activeElement
  }else if(target.shadowRoot?.activeElement)target=target.shadowRoot.activeElement
  else break
 }
 if(!target)return
 if(frame.hidden&&doc.activeElement!==target)target.focus({preventScroll:true})
 const ctrl=mods.has('Control'),shift=mods.has('Shift')
 const code=base===' '?'Space':/^[a-z]$/.test(base)?'Key'+base.toUpperCase():/^\d$/.test(base)?'Digit'+base:base
 const event=type=>target.dispatchEvent(new doc.defaultView.KeyboardEvent(type,{
  key,code,bubbles:true,cancelable:true,composed:true,ctrlKey:ctrl,shiftKey:shift,altKey:mods.has('Alt')
 }))
 const allowed=event('keydown')
 try{
  if(!allowed)return
  if(key==='Tab'){
   const list=[...doc.querySelectorAll('input,textarea,select,button,a[href],[tabindex],[contenteditable]')]
    .filter(el=>el.tabIndex>=0&&!el.disabled&&el.getClientRects().length)
   const i=list.indexOf(target)
   list[(i+(shift?-1:1)+list.length)%list.length]?.focus()
   return
  }
  if(!target.matches('input,textarea')&&!target.isContentEditable)return
  if(ctrl){
   const command={a:'selectAll',z:'undo',y:'redo'}[base]
   if(command)doc.execCommand(command)
   return
  }
  if(mods.has('Alt'))return
  if(key.startsWith('Arrow')||key==='Home'||key==='End'){
   const direction=['Home','ArrowLeft','ArrowUp'].includes(key)?'backward':'forward'
   const unit=['Home','End'].includes(key)?'lineboundary':['ArrowUp','ArrowDown'].includes(key)?'line':'character'
   doc.getSelection()?.modify(shift?'extend':'move',direction,unit)
  }else if(!target.readOnly){
   if(key==='Backspace'||key==='Delete')doc.execCommand(key==='Backspace'?'delete':'forwardDelete')
   else if(key==='Enter'&&target.localName==='input')target.form?.requestSubmit()
   else if(key==='Enter'||key.length===1)doc.execCommand('insertText',false,key==='Enter'?'\n':key)
  }
 }finally{event('keyup')}
}
