'use strict'
;(()=>{
 const dialog=$('apkDialog'), screen=$('androidScreen'), file=$('apkFile')
 const address=$('endpoint'),key=$('pairKey'),status=$('apkStatus')
 const pages=location.hostname==='besaworks.github.io'
 let connected=null,selected=null,controller=null,previousImage='',sequence=0
 let chain=Promise.resolve(),pointer=null,noticeTimer
 if(!pages&&/^#[\w-]{43}$/.test(location.hash)){
  connected={origin:location.origin,key:location.hash.slice(1)}
  history.replaceState(null,'',location.pathname)
 }
 address.value=pages?'':location.origin
 if(pages){
  try{address.value=localStorage.getItem('cepview-runner')||''}catch{}
 }
 function notify(message){
  clearTimeout(noticeTimer)
  $('apkNotice').textContent=message
  $('apkNotice').hidden=false
  noticeTimer=setTimeout(()=>$('apkNotice').hidden=true,4000)
 }
 // One stream and one command at a time. Never forward credentials on redirects.
 function request(auth,route,payload,signal){
  const send=async()=>{
   const binary=payload instanceof File
   const resp=await fetch(auth.origin+'/api/'+route,{
    method:'POST',signal,redirect:'error',credentials:'omit',cache:'no-store',
    headers:{Authorization:'Bearer '+auth.key,'Content-Type':binary?'application/vnd.android.package-archive':'application/json'},
    body:binary?payload:JSON.stringify(payload||{})
   }).catch(err=>{
    if(err.name==='AbortError')throw err
    throw new Error('Çalıştırıcıya ulaşılamadı. Adresi, özel ağ bağlantısını ve bilgisayarın açık olduğunu kontrol et.')
   })
   if(!resp.ok)throw new Error((await resp.text()).slice(0,450))
   return route==='frame'?resp.blob():resp.json()
  }
  const pending=chain.then(send)
  chain=pending.catch(()=>{})
  return pending
 }
 function dimensions(){
  const m=models[device.value]
  return {w:m.w,h:m.h,rotate:rotated}
 }
 function parseConnection(){
  if(connected)return connected
  let url
  try{url=new URL(address.value.trim())}catch{throw new Error('Çalıştırıcının bağlantı adresini gir.')}
  if(url.pathname!=='/'||url.search||url.username||url.password||
     !(url.protocol==='https:'||url.protocol==='http:'&&url.hostname==='127.0.0.1')){
   throw new Error('HTTPS sunucu adresini veya Windows çalıştırıcısının yerel adresini gir.')
  }
  const secret=url.hash.slice(1)||key.value.trim()
  if(!secret)throw new Error('Bağlantı anahtarı gerekli.')
  return {origin:url.origin,key:secret}
 }
 address.oninput=()=>{
  try{
   const url=new URL(address.value)
   if(url.hash){key.value=url.hash.slice(1);address.value=url.origin}
  }catch{}
 }
 function connectionFields(){
  $('connectFields').hidden=!!connected
  $('destination').textContent=connected?'Hedef • '+connected.origin:''
 }
 $('pickApk').onclick=()=>{file.value='';file.click()}
 file.onchange=()=>{
  selected=file.files[0]
  if(!selected)return
  $('fileInfo').textContent=selected.name+' · '+(selected.size/1048576).toFixed(1)+' MiB'
  const ok=/\.apk$/i.test(selected.name)&&selected.size>0&&selected.size<=300*1048576
  $('sendApk').disabled=!ok
  status.textContent=ok?'':'En fazla 300 MiB boyutunda bir .apk dosyası seç.'
  connectionFields()
  dialog.showModal()
 }
 function cancel(){
  controller?.abort()
  dialog.close()
 }
 $('cancelApk').onclick=cancel
 dialog.oncancel=cancel
 function display(active){
  apkActive=active
  document.body.classList.toggle('apk-mode',active)
  $('returnWeb').hidden=$('apkActions').hidden=screen.hidden=!active
  if(active){
   previewId=''
   frame.hidden=true
   frame.src='about:blank'
   $('startArea').hidden=true
  }else{
   home()
   screen.removeAttribute('src')
   if(previousImage)URL.revokeObjectURL(previousImage)
   previousImage=''
  }
  render()
 }
 async function showFrame(id){
  if(id!==sequence||!apkActive)return
  let wait=100
  try{
   if(!document.hidden){
    const blob=await request(connected,'frame')
    if(id!==sequence)return
    const next=URL.createObjectURL(blob)
    screen.src=next
    if(previousImage)URL.revokeObjectURL(previousImage)
    previousImage=next
   }else wait=1000
  }catch(err){
   if(id===sequence)notify(err.message)
   wait=2000
  }
  if(id===sequence)setTimeout(()=>showFrame(id),wait)
 }
 $('sendApk').onclick=async()=>{
  if(controller)return
  controller=new AbortController()
  const signal=controller.signal
  $('sendApk').disabled=true
  const id=++sequence
  try{
   const auth=parseConnection()
   status.textContent='Bağlantı doğrulanıyor…'
   try{await request(auth,'status',{},signal)}catch(err){
    if(!apkActive){connected=null;connectionFields()}
    throw err
   }
   connected=auth
   if(pages){
    try{localStorage.setItem('cepview-runner',auth.origin)}catch{}
   }
   key.value=''
   connectionFields()
   status.textContent='Android hazırlanıyor. İlk açılış birkaç dakika sürebilir.'
   await request(auth,'start',dimensions(),signal)
   status.textContent='APK yükleniyor ve açılıyor…'
   const result=await request(auth,'install',selected,signal)
   display(true)
   dialog.close()
   notify(result.package+' açıldı')
  }catch(err){
   if(!signal.aborted)status.textContent=err.message
   if(!apkActive&&connected)request(connected,'stop').catch(()=>{})
  }finally{
   controller=null
   $('sendApk').disabled=false
   if(apkActive)showFrame(id)
  }
 }
 function resize(){
  if(!apkActive)return
  render()
  request(connected,'start',dimensions()).catch(err=>notify(err.message))
 }
 device.addEventListener('change',resize)
 function action(input){
  if(apkActive)request(connected,'action',input).catch(err=>notify(err.message))
 }
 document.querySelectorAll('[data-apk]').forEach(btn=>btn.onclick=()=>{
  if(btn.dataset.apk==='rotate'){rotated=!rotated;resize()}
  else action({op:btn.dataset.apk})
 })
 $('returnWeb').onclick=()=>{
  sequence++
  pointer=null
  display(false)
  request(connected,'stop').catch(err=>notify(err.message))
 }
 // Limit input to the actual Android image, excluding any letterboxing.
 function point(e){
  const r=screen.getBoundingClientRect(),w=screen.naturalWidth,h=screen.naturalHeight
  if(!w||!h)return null
  const scale=Math.min(r.width/w,r.height/h)
  const x=Math.floor((e.clientX-r.left-r.width/2)/scale+w/2)
  const y=Math.floor((e.clientY-r.top-r.height/2)/scale+h/2)
  if(x<0||x>=w||y<0||y>=h)return null
  return {x,y}
 }
 screen.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  const p=point(e)
  if(!p)return
  screen.setPointerCapture(e.pointerId)
  pointer={...p,id:e.pointerId,time:e.timeStamp}
 }
 screen.onpointerup=e=>{
  const start=pointer
  if(!start||start.id!==e.pointerId)return
  pointer=null
  const p=point(e)
  if(!p)return
  const duration=Math.min(2000,Math.max(30,Math.round(e.timeStamp-start.time)))
  const swipe=duration>450||Math.hypot(p.x-start.x,p.y-start.y)>8
  action({op:swipe?'swipe':'tap',x:start.x,y:start.y,x2:p.x,y2:p.y,duration})
 }
 screen.onpointercancel=()=>pointer=null
 screen.oncontextmenu=e=>e.preventDefault()
})()
