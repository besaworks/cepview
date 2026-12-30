const $=id=>document.getElementById(id)
const paths={...iosPaths,
info:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 7v.2M11 11h1v6m-1 0h2',
back:'M15 5l-7 7 7 7',forward:'M9 5l7 7-7 7',
expand:'M9 3H3v6m0-6 6 6m6-6h6v6m0-6-6 6M3 15v6h6m-6 0 6-6m6 6h6v-6m0 6-6-6',
shrink:'M3 9h6V3m0 6L3 3m12 0v6h6m-6 0 6-6M3 15h6v6m0-6-6 6m12 0v-6h6m-6 0 6 6',
phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2 M11 19h2',
install:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
arrow:'M3 12h18m-7-7 7 7-7 7',
home:'M3 10l9-8 9 8v11h-6v-7H9v7H3Z',
reload:'M20 10a8 8 0 1 0 0 5M20 4v6h-6',
edit:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4',
external:'M14 3h7v7M21 3 10 14M10 5H4v15h15v-6',
rotate:'M7 12l7-7 8 8-7 7zM3 10a8 8 0 0 1 6-7M3 5v5h5',
keyboard:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
full:'M3 3h18v18H3zM3 8h18M3 16h18',
globe:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
close:'M6 6l12 12M18 6 6 18',
plus:'M12 5v14M5 12h14',
minimize:'M5 12h14',
maximize:'M6 6h12v12H6z',
search:'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M16 16l5 5',
folder:'M3 6h7l2 3h9v10H3z',
mail:'M3 6h18v12H3zM3 7l9 7 9-7',
photo:'M3 5h18v14H3zM3 17l6-6 4 4 3-3 5 5',
music:'M9 18V5l11-2v13M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
compass:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M16 8l-3 5-5 3 3-5z'}
const actions={home:'Adresi değiştir',reload:'Yenile',rotate:'Döndür',full:'Tarayıcı çubuklarını aç veya kapat',keyboard:'Türkçe Q klavye',external:'İlk adresi yeni sekmede aç'}
for(const [key,name] of Object.entries(actions)){
 document.querySelector('aside').insertAdjacentHTML('beforeend',`<button title="${name}" aria-label="${name}" data-action="${key}"><i data-i="${key}"></i></button>`)
}
function iconMarkup(name,size=20){
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
document.querySelectorAll('i').forEach(i=>i.innerHTML=iconMarkup(i.dataset.i))
const keyboard=createKeyboard(document.querySelector('[data-action=keyboard]'))
const models=[]
const iphone={group:'iPhone',apple:true}
const androidPhone={group:'Android telefonlar'}
const ipad={group:'iPad',apple:true,tablet:true}
const androidTablet={group:'Android tabletler',tablet:true}
function add(type,name,w,h,top=type.tablet?24:30){
 models.push({...type,name,w,h,top})
}
for(const n of [17,16,15]){
 const base=n===17?[402,874,62]:[393,852,59]
 add(iphone,'iPhone '+n,...base)
 add(iphone,'iPhone '+n+' Pro',...(n===15?base:[402,874,62]))
 add(iphone,'iPhone '+n+' Pro Max',...(n===15?[430,932,59]:[440,956,62]))
 if(n===16||n===17)add(iphone,'iPhone '+n+'e',390,844,47)
}
add(iphone,'iPhone 16 Plus',430,932,59)
add(iphone,'iPhone 14',390,844,47)
add(iphone,'iPhone 13',390,844,47)
add(iphone,'iPhone SE (2022)',375,667,20)
for(const n of [26,25,24]){
 add(androidPhone,'Galaxy S'+n,360,780)
 add(androidPhone,'Galaxy S'+n+' Ultra',412,n===24?915:891)
 add(androidPhone,'Galaxy S'+n+' FE'+(n===26?' (tahmini)':''),384,832)
}
add(androidPhone,'Galaxy A16',384,832)
add(androidPhone,'Galaxy A56',384,832)
add(androidPhone,'Pixel 9',412,923)
add(androidPhone,'Pixel 10 Pro',412,923)
add(androidPhone,'Redmi Note 14',393,873)
add(ipad,'iPad mini (A17 Pro)',744,1133)
add(ipad,'iPad Air 11″',820,1180)
add(ipad,'iPad Pro 13″',1032,1376)
add(androidTablet,'Galaxy Tab A9',600,1005)
add(androidTablet,'Pixel Tablet',800,1280)
add(androidTablet,'Galaxy Tab S10+',876,1400)
models.push(
 {group:'Desktop',desktop:true,tablet:false,name:'Desktop 16:9',top:0,sizes:{'1080p':[1920,1080],'2K':[2560,1440],'4K':[3840,2160]}},
 {group:'Desktop',desktop:true,tablet:false,name:'Desktop 16:10',top:0,sizes:{'1200p':[1920,1200],'2K':[2560,1600],'4K':[3840,2400]}}
)
const device=$('device'),browser=$('browser'),stage=$('stage'),phone=$('phone'),frame=document.querySelector('iframe')
models.forEach((m,i)=>{
 if(device.lastElementChild?.label!==m.group){
  const section=document.createElement('optgroup')
  section.label=m.group
  device.append(section)
 }
 device.lastElementChild.append(new Option(m.name,i))
})
let rotated=false,full=false,site='',prepared
const positions={'Safari':'bottom','iOS Chrome':'top'}
const browsers={ios:['Safari','iOS Chrome'],android:['Chrome']}
// The second list holds the browsers of a phone or tablet and the sizes of a desktop.
const lastChoice={}
let system='windows'
// The computer the site takes itself to run on, or '' for this device's own browser.
// Only same-origin previews can be changed.
function computer(){
 return models[device.value].desktop&&new URL(site).origin===location.origin?system:''
}
let openedOn
function openSite(){
 openedOn=computer()
 frame.contentWindow.location.replace(openedOn?'desktop.html?url='+encodeURIComponent(site):site)
}
// A site looks at its browser while it loads, so another computer loads it again.
function syncSite(){
 if(!frame.hidden&&computer()!==openedOn)openSite()
}
// Called by desktop.html, and for the pages that the site itself goes on to.
function desktopWindow(view){
 actAsDesktop(view,openedOn==='macos',()=>{
  const [width,height]=models[device.value].sizes[browser.value]
  return {width,height,availHeight:height-$('menubar').offsetHeight-$('taskbar').offsetHeight}
 })
 view.addEventListener('pagehide',()=>{
  const old=view.document
  let tries=500
  const follow=()=>{
   const doc=siteDocument()
   if(doc&&doc!==old){
    if(openedOn&&!isLoader(doc))desktopWindow(view)
   }else if(tries--)setTimeout(follow)
  }
  follow()
 })
}
function isLoader(doc){
 return doc.URL.startsWith(new URL('desktop.html?',location.href).href)
}
function choiceKey(){
 const m=models[device.value]
 return m.desktop?m.name:m.apple?'ios':'android'
}
function choose(){
 const key=choiceKey(),{desktop,sizes}=models[device.value]
 const names=desktop?Object.keys(sizes):browsers[key]
 browser.replaceChildren(...names.map(v=>new Option(v,v)))
 browser.value=lastChoice[key]||names[0]
 browser.ariaLabel=desktop?'Ekran boyutu':'Tarayıcı'
 $('badge').hidden=!!desktop
 if(desktop)rotated=false
 document.querySelector('[data-action=rotate]').hidden=!!desktop
 keyboard.enable(!!desktop)
 render()
 syncSite()
}
let expanded=false
function setExpanded(value){
 expanded=value
 document.body.classList.toggle('expanded',value)
 $('shrink').hidden=!value
 render()
 $(value?'shrink':'expand').focus({preventScroll:true})
}
$('expand').onclick=()=>{
 setExpanded(true)
 // Installed PWAs and iPhones can use the layout without the Fullscreen API.
 if(document.fullscreenEnabled&&!document.fullscreenElement&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone){
  document.documentElement.requestFullscreen().catch(()=>{})
 }
}
function leaveExpanded(){
 if(!expanded)return
 setExpanded(false)
 if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
}
$('shrink').onclick=leaveExpanded
document.addEventListener('keydown',e=>{if(e.key==='Escape')leaveExpanded()})
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement)leaveExpanded()
})
function render(){
 const m=models[device.value],android=browser.value==='Chrome',safari=browser.value==='Safari',se=m.top===20
 const desktop=!!m.desktop,mac=desktop&&system==='macos'
 const [width,height]=desktop?m.sizes[browser.value]:[m.w,m.h]
 const w=rotated?height:width,h=rotated?width:height
 const notch=m.top===47,cover=coversScreen(),side=rotated&&!se&&!m.tablet
 // SE bezels surround the 375 × 667 display.
 const bodyWidth=w+(se?(rotated?174:38):0)
 const bodyHeight=h+(se?(rotated?38:174):0)
 const phoneBars=m.apple&&!m.tablet
 // Safari has a single layout on a phone that is turned.
 $('layouts').hidden=!m.apple||phoneBars&&safari&&rotated
 $('views').hidden=!desktop
 for(const button of $('views').children)button.setAttribute('aria-pressed',String(!full&&button.dataset.view===system))
 const scale=expanded?Math.min(stage.clientWidth/bodyWidth,stage.clientHeight/bodyHeight):Math.min((stage.clientWidth-44)/bodyWidth,(stage.clientHeight-52)/bodyHeight,1)
 const s=Math.max(.01,scale)
 limitPixels(s)
 $('badge').className=safari?'safari':''
 phone.className=(android?'android ':desktop?(mac?'desktop macos ':'desktop windows '):'')+(full?'full':'')
 phone.classList.toggle('se',se)
 phone.classList.toggle('notch',notch)
 phone.classList.toggle('tablet',m.tablet)
 phone.classList.toggle('landscape',rotated)
 phone.classList.toggle('island',!se&&!notch&&!m.tablet&&!desktop)
 phone.classList.toggle('cover',cover)
 Object.assign(phone.style,{
  width:bodyWidth+'px',height:bodyHeight+'px',transform:'scale('+s+')',
  borderRadius:desktop?'4px':m.tablet?'22px':se?'52px':notch?'47px':android?'32px':'53px',
  paddingInline:side&&!cover&&(android||full)?(android?'24px':'48px'):'0'
 })
 $('status').hidden=rotated&&!m.tablet
 $('status').style.height=m.top+'px'
 document.querySelector('#status b').hidden=se||notch||m.tablet
 const position=positions[browser.value]
 for(const button of $('layouts').children){
  button.hidden=!safari&&button.dataset.position==='compact'
  button.setAttribute('aria-pressed',String(!full&&position===button.dataset.position))
 }
 const compact=position==='compact'
 const area=phoneBars&&!full?iosSite(browser.value,position,rotated,m.top,se):null
 renderIosBars(area&&{position,landscape:rotated,camera:m.top,se},side&&!cover?m.top:0,area)
 phone.classList.toggle('compact',compact)
 $('address').style.order=compact||position==='bottom'?'1':'0'
 $('address').style.height=desktop?(mac?'52px':'46px'):android?'56px':'54px'
 $('bar').style.order=2
 $('bar').style.height=rotated&&!m.tablet?'34px':'46px'
 $('gesture').style.order=3
 $('gesture').hidden=se
 const gesture=desktop?0:m.tablet?20:android?22:rotated?18:34
 $('gesture').style.height=gesture+'px'
 // The bars keep clear of the camera where the site runs underneath it.
 $('address').style.paddingInline=side&&cover?m.top+'px':''
 document.querySelector('[data-action=full]').classList.toggle('active',full)
 const screen=$('screen')
 // Give the form the displayed size, while the iframe keeps the model's CSS viewport.
 Object.assign($('startArea').style,{
  width:screen.clientWidth*s+'px',
  height:screen.clientHeight*s+'px',
  transform:'scale('+1/s+')'
 })
 document.querySelector('footer').textContent=`Ekran ${w} × ${h}  ·  Site ${screen.clientWidth} × ${screen.clientHeight} px  ·  %${Math.round(s*100)}`
 phone.style.left=(stage.clientWidth-bodyWidth*s)/2+'px'
 phone.style.top=(stage.clientHeight-bodyHeight*s)/2+'px'
 if(cover)setInsets({
  top:0,
  left:side?m.top:0,
  // An iPhone keeps both sides clear, Android only the side of the camera.
  // Chrome's buttons stand on the other side of a turned iPhone.
  right:side&&!android&&!(area&&!safari)?m.top:0,
  bottom:!se&&(full||area&&safari&&rotated)?gesture:0
 })
}

// Fills the bars of an iPhone, or takes them away for any other screen.
let iosKey=''
function renderIosBars(layout,side,area){
 const ios=$('ios'),safari=browser.value==='Safari'
 ios.hidden=!layout
 phone.classList.toggle('iosbars',!!layout)
 const key=layout?JSON.stringify([browser.value,layout]):''
 if(key!==iosKey){
  iosKey=key
  ios.className=layout?(safari?'ios-safari ':'ios-chrome ')+(layout.landscape?'turned '+layout.position:layout.position)+(layout.se?' small':''):''
  ios.style.setProperty('--camera',(layout?.camera||0)+'px')
  ios.innerHTML=layout?iosBars(browser.value,layout.position,layout.landscape):''
  updateSiteName()
 }
 // The page's own colour goes on behind the bars.
 pageColour=siteColour()
 // Chrome's dark buttons show behind the round corners of the page.
 phone.style.background=!layout?'':safari?pageColour:layout.landscape?`linear-gradient(90deg,${pageColour} 50%,#0f110e 50%)`:'#1a1b1f'
 phone.classList.toggle('darkpage',!!layout&&isDark(pageColour))
 $('status').style.color=layout&&(!safari||isDark(pageColour))?'white':''
 Object.assign($('screen').style,layout
  ?{position:'absolute',top:area.top+'px',right:area.right+(safari?side:0)+'px',bottom:area.bottom+'px',left:area.left+side+'px'}
  :{position:'',top:'',right:'',bottom:'',left:''})
}
let pageColour='white'
function siteColour(){
 const doc=siteDocument()
 if(!doc?.body||!site||new URL(site).origin!==location.origin)return 'white'
 for(const element of [doc.body,doc.documentElement]){
  const colour=doc.defaultView.getComputedStyle(element).backgroundColor
  if(!/^rgba\(.*, 0\)$/.test(colour))return colour
 }
 return doc.querySelector('meta[name=theme-color]')?.content||'white'
}
function isDark(colour){
 const context=document.createElement('canvas').getContext('2d')
 context.fillStyle=colour
 context.fillRect(0,0,1,1)
 const [red,green,blue]=context.getImageData(0,0,1,1).data
 return red*.3+green*.6+blue*.1<128
}

// A desktop drawn small on a phone would still paint at the phone's full pixel
// density, and iOS reloads a page that runs out of memory. Same-origin sites get
// twice the pixels that are shown, which leaves room to zoom in.
let pixelRatio=devicePixelRatio
function limitPixels(scale){
 const ratio=Math.min(devicePixelRatio,Math.ceil(devicePixelRatio*scale*8)/4)
 if(ratio===pixelRatio)return
 pixelRatio=ratio
 if(prepared&&prepared===siteDocument())announceSize()
}

// A site that asks for viewport-fit=cover runs underneath the camera and the
// home indicator, and reads their size from env(safe-area-inset-*). A frame
// gets no such values, so its styles are pointed at variables set from here.
// Only same-origin previews can be read and changed.
function siteDocument(){
 if(frame.hidden)return null
 try{return frame.contentDocument}catch{return null}
}
function coversScreen(){
 const metas=siteDocument()?.querySelectorAll('meta[name=viewport]')
 return !!metas?.length&&/viewport-fit\s*=\s*cover/i.test(metas[metas.length-1].content)
}
function setInsets(insets){
 const root=siteDocument().documentElement
 let changed=false
 for(const [side,size] of Object.entries(insets)){
  const name='--cepview-inset-'+side,value=size+'px'
  if(root.style.getPropertyValue(name)===value)continue
  root.style.setProperty(name,value)
  changed=true
 }
 if(changed)announceSize()
}
// Flutter measures the insets and the pixel ratio again only when the page is resized.
function announceSize(){
 const view=frame.contentWindow
 view.dispatchEvent(new view.Event('resize'))
 view.visualViewport?.dispatchEvent(new view.Event('resize'))
}
function redirectStyle(style){
 const css=style?.cssText
 if(!css?.includes('safe-area-inset-'))return false
 style.cssText=css.replace(/env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,\s*[^(),]*)?\)/g,'var(--cepview-inset-$1,0px)')
 return style.cssText!==css
}
function redirectRules(owner){
 let rules,changed=false
 try{rules=owner.cssRules}catch{return false}
 if(openedOn&&owner.media?.mediaText){
  const query=desktopQuery(owner.media.mediaText)
  if(query!==owner.media.mediaText)owner.media.mediaText=query
 }
 for(const rule of rules||[]){
  if(redirectStyle(rule.style))changed=true
  if(redirectRules(rule))changed=true
 }
 return changed
}
function redirectInsets(){
 const doc=siteDocument()
 if(!doc?.documentElement||!site||new URL(site).origin!==location.origin)return
 const redirect=node=>{
  if(node.nodeType!==1)return false
  let changed=false
  for(const element of [node,...node.querySelectorAll('[style],style,link[rel=stylesheet]')]){
   if(redirectStyle(element.style))changed=true
   if(element.sheet){if(redirectRules(element.sheet))changed=true}
   else if(element.localName==='link')element.addEventListener('load',()=>{
    if(element.sheet&&redirectRules(element.sheet))announceSize()
   },{once:true})
  }
  return changed
 }
 const observer=new frame.contentWindow.MutationObserver(records=>{
  let changed=false,meta=false
  for(const record of records){
   if(record.type==='attributes'){
    if(redirectStyle(record.target.style))changed=true
   }else for(const node of record.addedNodes){
    if(redirect(node))changed=true
    if(node.localName==='meta')meta=true
   }
  }
  if(meta)render()
  if(changed)announceSize()
 })
 observer.observe(doc,{subtree:true,childList:true,attributes:true,attributeFilter:['style']})
 const changed=redirect(doc.documentElement)
 render()
 if(changed)announceSize()
}
device.onchange=choose
browser.onchange=()=>{
 lastChoice[choiceKey()]=browser.value
 if(!models[device.value].desktop)full=false
 render()
}
for(const button of $('layouts').children){
 button.onclick=()=>{
  positions[browser.value]=button.dataset.position
  full=false
  render()
 }
}
for(const button of $('views').children){
 button.onclick=()=>{
  system=button.dataset.view
  full=false
  render()
  syncSite()
 }
}
new ResizeObserver(render).observe(stage)

// A small finger movement can exceed Flutter's tap slop when the SE is
// scaled down. Keep the initial contact until the finger starts a drag.
// Only same-origin previews expose a document to the parent.
function stabilizeSETaps(){
 if(!site||frame.hidden||new URL(site).origin!==location.origin)return
 let doc
 try{doc=frame.contentDocument}catch{return}
 if(!doc)return
 const tapRadius=14 // CSS pixels on the host screen
 let start
 function track(event){
  if(!start||event.pointerId!==start.id)return
  const distance=Math.hypot(event.clientX-start.x,event.clientY-start.y)
  if(event.target!==start.target||distance*start.scale>=tapRadius){
   start=null
   return
  }
  if(distance===0&&event.type==='pointerup')return
  if(event.type==='pointermove'){
   event.stopPropagation()
   return
  }
  // Flutter also processes the release position. Keep the original events
  // (including their timestamps) so long presses and cancellation still work.
  Object.defineProperties(event,{
   clientX:{value:start.x},clientY:{value:start.y},
   offsetX:{value:start.offsetX},offsetY:{value:start.offsetY}
  })
 }
 doc.addEventListener('pointerdown',event=>{
  start=null
  if(event.pointerType!=='touch'||!event.isPrimary||event.target.localName!=='flutter-view')return
  if(!phone.classList.contains('se'))return
  const scale=frame.getBoundingClientRect().width/frame.clientWidth
  if(scale>=1)return
  start={id:event.pointerId,target:event.target,scale,
   x:event.clientX,y:event.clientY,offsetX:event.offsetX,offsetY:event.offsetY}
 },true)
 doc.addEventListener('pointermove',track,true)
 doc.addEventListener('pointerup',event=>{track(event);start=null},true)
 doc.addEventListener('pointercancel',()=>{start=null},true)
}

// A bsy_canvas_web page stops its own loading, so the frame may get no load
// event for it. Look for a new document as well.
function prepareSite(){
 const doc=siteDocument()
 if(!doc||doc===prepared||doc.readyState!=='complete'||isLoader(doc))return
 prepared=doc
 if(site&&new URL(site).origin===location.origin){
  Object.defineProperty(frame.contentWindow,'devicePixelRatio',{configurable:true,get:()=>pixelRatio})
  announceSize()
 }
 redirectInsets()
 stabilizeSETaps()
}
frame.addEventListener('load',prepareSite)
frame.addEventListener('load',()=>keyboard.update())
setInterval(()=>{
 prepareSite()
 // Flutter sets the colour of its page after the page has loaded.
 if(!$('ios').hidden&&siteColour()!==pageColour)render()
},250)

// Frame navigations share session history with the top-level page.
// A form entry bounds the preview even when the frame is cross-origin.
let previewId='',atForm=true
function showPreview(visible){
 atForm=!visible
 frame.hidden=atForm
 keyboard.update()
 $('startArea').hidden=visible
 $('host').textContent=visible?new URL(site).host+new URL(site).pathname:'CepView'
 $('tabTitle').textContent=visible?new URL(site).host:'CepView'
 updateSiteName()
 render()
 if(visible)syncSite()
}
function updateSiteName(){
 const name=atForm?'CepView':new URL(site).host
 document.querySelectorAll('#ios :is(.site,.title)').forEach(element=>{
  element.textContent=name
  element.style.fontSize=''
  // Long names get smaller before they are cut off.
  const fits=element.clientWidth/element.scrollWidth
  if(fits<1)element.style.fontSize=Math.max(12,Math.floor(18*fits))+'px'
 })
 document.querySelectorAll('[data-action=back]').forEach(b=>b.disabled=atForm)
 document.querySelectorAll('[data-action=forward]').forEach(b=>b.disabled=!previewId)
}
window.addEventListener('popstate',event=>{
 if(previewId)showPreview(event.state?.preview===previewId)
})
function home(){
 previewId=''
 showPreview(false)
 frame.removeAttribute('src')
}
// Measure inside the unscaled form. Leave room for the submit button even in landscape.
const urlField=$('url')
function fitURL(){
 if($('startArea').hidden)return
 const box=urlField.parentElement
 const previous=urlField.scrollTop
 box.style.height=''
 urlField.style.height='21px'
 if(!urlField.value)return
 const minimum=box.offsetHeight
 const available=$('startArea').clientHeight-$('form').offsetHeight+minimum-2
 const height=Math.min(168,urlField.scrollHeight,Math.max(21,available-10))
 if(height>21)box.style.height=Math.max(minimum,height+10)+'px'
 urlField.style.height=height+'px'
 urlField.scrollTop=urlField.selectionEnd===urlField.value.length?urlField.scrollHeight:previous
}
new ResizeObserver(fitURL).observe($('startArea'))
urlField.oninput=()=>{
 urlField.setCustomValidity('')
 if(/[\r\n]/.test(urlField.value))urlField.value=urlField.value.replace(/[\r\n]/g,'')
 fitURL()
}
urlField.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault()
  $('form').requestSubmit()
 }
}
urlField.onbeforeinput=e=>{
 if(e.inputType==='insertLineBreak'){
  e.preventDefault()
  $('form').requestSubmit()
 }
}
$('form').onsubmit=e=>{
 e.preventDefault()
 const field=$('url'),raw=field.value.trim()
 try{
  const url=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw)
  if(!url.hostname.includes('.')||url.username||url.password||url.origin===location.origin&&url.pathname===location.pathname)throw Error()
  site=url.href
  previewId=String(Date.now())
  history.pushState({preview:previewId},'')
  openedOn=undefined
  showPreview(true)
 }catch{
  field.setCustomValidity('Geçerli bir adres gir. Örneğin kullanici.github.io/proje/')
  field.reportValidity()
 }
}
document.addEventListener('click',event=>{
 const btn=event.target.closest('[data-action]')
 if(!btn)return
 switch(btn.dataset.action){
 case 'back':if(!atForm)history.back();return
 case 'forward':if(previewId)history.forward();return
 case 'home':home();$('url').select();return
 case 'reload':if(!frame.hidden)openSite();return
 case 'external':if(!frame.hidden)window.open(site,'_blank','noopener,noreferrer');else $('url').focus();return
 case 'keyboard':keyboard.toggle();return
 case 'rotate':rotated=!rotated;break
 case 'full':full=!full;break
 }
 render()
})
$('info').onclick=()=>$('about').showModal()
$('closeAbout').onclick=()=>$('about').close()
$('help').onclick=()=>$('installHelp').showModal()
$('closeHelp').onclick=()=>$('installHelp').close()
choose()
home()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
