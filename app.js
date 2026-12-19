const $=id=>document.getElementById(id)
const paths={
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
plus:'M4 12h16M12 4v16',minus:'M4 12h16',
fit:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
full:'M3 3h18v18H3zM3 8h18M3 16h18'}
const actions={home:'Adresi değiştir',reload:'Yenile',rotate:'Döndür',full:'Tarayıcı çubuklarını aç veya kapat',plus:'Yaklaş',minus:'Uzaklaş',fit:'Sığdır',external:'İlk adresi yeni sekmede aç'}
for(const [key,name] of Object.entries(actions)){
 document.querySelector('aside').insertAdjacentHTML('beforeend',`<button title="${name}" aria-label="${name}" data-action="${key}"><i data-i="${key}"></i></button>`)
}
document.querySelectorAll('i').forEach(i=>i.innerHTML=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i.dataset.i]}"/></svg>`)
const models=[]
function add(name,w,h,top=30){models.push({name,w,h,top})}
for(const n of [17,16,15]){
 const base=n===17?[402,874,62]:[393,852,59]
 add('iPhone '+n,...base)
 add('iPhone '+n+' Pro',...(n===15?base:[402,874,62]))
 add('iPhone '+n+' Pro Max',...(n===15?[430,932,59]:[440,956,62]))
}
add('iPhone 16 Plus',430,932,59)
add('iPhone 14',390,844,47)
add('iPhone 13',390,844,47)
add('iPhone SE (2022)',375,667,20)
for(const n of [26,25,24]){
 add('Galaxy S'+n,360,780)
 add('Galaxy S'+n+' Ultra',412,n===24?915:891)
 add('Galaxy S'+n+' FE'+(n===26?' (tahmini)':''),384,832)
}
add('Galaxy A16',384,832)
add('Galaxy A56',384,832)
add('Pixel 9',412,923)
add('Pixel 10 Pro',412,923)
add('Redmi Note 14',393,873)
const device=$('device'),browser=$('browser'),stage=$('stage'),phone=$('phone'),frame=document.querySelector('iframe')
models.forEach((m,i)=>device.add(new Option(m.name,i)))
let rotated=false,full=false,zoom=0,site='',iosChoice='Safari'
const positions={'Safari':'bottom','iOS Chrome':'top'}
function choose(){
 const ios=models[device.value].name.startsWith('iPhone')
 browser.replaceChildren(...(ios?['Safari','iOS Chrome']:['Chrome']).map(v=>new Option(v,v)))
 if(ios)browser.value=iosChoice
 zoom=0
 render()
}
let expanded=false
function setExpanded(value){
 expanded=value
 document.body.classList.toggle('expanded',value)
 $('shrink').hidden=!value
 render()
 stage.scrollTo(0,0)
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
 const w=rotated?m.h:m.w,h=rotated?m.w:m.h
 const notch=m.top===47
 // SE bezels surround the 375 × 667 display.
 const bodyWidth=w+(se?(rotated?174:38):0)
 const bodyHeight=h+(se?(rotated?38:174):0)
 const scale=expanded?Math.min(stage.clientWidth/bodyWidth,stage.clientHeight/bodyHeight):zoom||Math.min((stage.clientWidth-44)/bodyWidth,(stage.clientHeight-52)/bodyHeight,1)
 const s=Math.max(.1,scale)
 $('badge').className=safari?'safari':''
 phone.className=(android?'android ':'')+(full?'full':'')
 phone.classList.toggle('se',se)
 phone.classList.toggle('notch',notch)
 phone.classList.toggle('landscape',rotated)
 Object.assign(phone.style,{width:bodyWidth+'px',height:bodyHeight+'px',transform:'scale('+s+')',borderRadius:se?'52px':notch?'47px':android?'32px':'53px',paddingInline:rotated&&!se?(android?'24px':'48px'):'0'})
 $('status').hidden=rotated
 $('status').style.height=m.top+'px'
 document.querySelector('#status b').hidden=se||notch
 const position=positions[browser.value]
 $('layouts').hidden=android
 for(const button of $('layouts').children){
  button.hidden=!safari&&button.dataset.position==='compact'
  button.setAttribute('aria-pressed',String(!full&&position===button.dataset.position))
 }
 const compact=position==='compact'
 phone.classList.toggle('compact',compact)
 $('address').style.order=compact||position==='bottom'?'1':'0'
 $('address').style.height=android?'56px':'54px'
 $('bar').style.order=2
 $('bar').style.height=rotated?'34px':'46px'
 $('gesture').style.order=3
 $('gesture').hidden=se
 $('gesture').style.height=android?'22px':rotated?'18px':'34px'
 document.querySelector('[data-action=full]').classList.toggle('active',full)
 const screen=$('screen')
 document.querySelector('footer').textContent=`Ekran ${w} × ${h}  ·  Site ${screen.clientWidth} × ${screen.clientHeight} px  ·  %${Math.round(s*100)}`
 phone.dataset.scale=s
 const outer=phone.parentElement
 outer.style.width=(expanded?stage.clientWidth:Math.max(stage.clientWidth,bodyWidth*s+40))+'px'
 outer.style.height=(expanded?stage.clientHeight:Math.max(stage.clientHeight,bodyHeight*s+40))+'px'
 phone.style.left=(outer.clientWidth-bodyWidth*s)/2+'px'
 phone.style.top=(outer.clientHeight-bodyHeight*s)/2+'px'
}
const wrap=document.createElement('div')
wrap.style.cssText='position:relative;overflow:hidden'
stage.append(wrap)
wrap.append(phone)
device.onchange=choose
browser.onchange=()=>{iosChoice=browser.value;full=false;render()}
for(const button of $('layouts').children){
 button.onclick=()=>{
  positions[browser.value]=button.dataset.position
  full=false
  render()
 }
}
new ResizeObserver(()=>{zoom=0;render()}).observe(stage)
// Frame navigations share session history with the top-level page.
// A form entry bounds the preview even when the frame is cross-origin.
let previewId='',atForm=true
function showPreview(visible){
 atForm=!visible
 frame.hidden=atForm
 $('form').hidden=visible
 $('host').textContent=visible?new URL(site).host+new URL(site).pathname:'CepView'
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
$('url').oninput=e=>e.target.setCustomValidity('')
$('form').onsubmit=e=>{
 e.preventDefault()
 const field=$('url'),raw=field.value.trim()
 try{
  const url=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw)
  if(!url.hostname.includes('.')||url.username||url.password||url.origin===location.origin&&url.pathname===location.pathname)throw Error()
  site=url.href
  previewId=String(Date.now())
  history.pushState({preview:previewId},'')
  showPreview(true)
  frame.contentWindow.location.replace(site)
 }catch{
  field.setCustomValidity('Geçerli bir adres gir. Örneğin kullanici.github.io/proje/')
  field.reportValidity()
 }
}
document.querySelectorAll('[data-action]').forEach(btn=>btn.onclick=()=>{
 switch(btn.dataset.action){
 case 'back':if(!atForm)history.back();return
 case 'forward':if(previewId)history.forward();return
 case 'home':home();$('url').select();return
 case 'reload':if(!frame.hidden)frame.src=site;return
 case 'external':if(!frame.hidden)window.open(site,'_blank','noopener,noreferrer');else $('url').focus();return
 case 'rotate':rotated=!rotated;zoom=0;break
 case 'full':full=!full;break
 case 'fit':zoom=0;break
 default:zoom=Math.min(2,Math.max(.15,+phone.dataset.scale+(btn.dataset.action==='plus'?.1:-.1)))
 }
 render()
 stage.scrollTo((wrap.clientWidth-stage.clientWidth)/2,0)
})
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('closeHelp').onclick=()=>document.querySelector('dialog').close()
home()
choose()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
