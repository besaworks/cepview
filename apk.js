'use strict'
;(()=>{
 const dialog=$('apkDialog'), screen=$('androidScreen'), file=$('apkFile')
 const address=$('endpoint'),key=$('pairKey'),status=$('apkStatus')
 let account=null,checking=null,slug=''
 const direct=location.hostname.endsWith('.ts.net')
 let saved={},current=0
 let connected=null,selected=null,controller=null,previousImage='',sequence=0
 let chain=Promise.resolve(),pointer=null,noticeTimer
 if(direct){
  address.value=location.origin
  address.readOnly=true
 }else{
  try{saved=JSON.parse(localStorage.getItem('cepview-session-info'))||{}}catch{}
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
    throw new Error('GitHub test makinesine ulaşılamadı. Oturum süresini, Tailscale bağlantını ve adresi kontrol et.')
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
  const raw=address.value.trim()
  let url
  try{url=new URL(raw.includes('://')?raw:'https://'+raw)}catch{throw new Error('GitHub test makinesinin DNS adını gir.')}
  if(!/^cepview-test(-[0-9]+)?[.][a-z0-9.-]+[.]ts[.]net$/.test(url.hostname)||
     url.protocol!=='https:'||url.port||url.username||url.password||url.pathname!=='/'||url.search||url.hash){
   throw new Error('Tailscale’deki cepview-test makinesinin tam DNS adını gir.')
  }
  const secret=key.value.trim()
  if(secret.length<32)throw new Error('GitHub’da CEPVIEW_KEY olarak kaydettiğin anahtarı gir.')
  return {origin:url.origin,key:secret,repo:slug}
 }
 // Remember only a navigation preference. It grants no GitHub or emulator access.
 const accountKey='cepview-github-account',challengeKey='cepview-github-challenge'
 let challenge
 try{
  const user=JSON.parse(localStorage.getItem(accountKey))
  if(Number.isSafeInteger(user?.id)&&typeof user.login==='string')account=user
 }catch{}
 function prepareCode(){
  if(!challenge){
   try{challenge=JSON.parse(sessionStorage.getItem(challengeKey))}catch{}
  }
  if(!challenge||Date.now()>=challenge.expires){
   const random=crypto.getRandomValues(new Uint8Array(16))
   const code='cepview-'+Array.from(random,v=>v.toString(16).padStart(2,'0')).join('')
   challenge={code,expires:Date.now()+600000}
   try{sessionStorage.setItem(challengeKey,JSON.stringify(challenge))}catch{}
   $('gistLink').value=''
   $('copyCode').textContent='Kodu kopyala'
  }
  $('githubCode').textContent=challenge.code
 }
 $('copyCode').onclick=async()=>{
  prepareCode()
  try{
   await navigator.clipboard.writeText(challenge.code)
   $('copyCode').textContent='Kopyalandı'
   status.textContent=''
  }catch{
   status.textContent='Koda basılı tutup tamamını kopyala.'
  }
 }
 async function login(signal){
  const proof=challenge
  if(Date.now()>=proof.expires){
   prepareCode()
   throw new Error('Kodun süresi doldu. Yeni kodla Gist’i güncelle.')
  }
  const user=await github.verifyGist($('gistLink').value,proof,signal)
  if(!signal.aborted){
   challenge=null
   $('gistLink').value=$('githubCode').textContent=''
   try{
    sessionStorage.removeItem(challengeKey)
    localStorage.setItem(accountKey,JSON.stringify(user))
   }catch{}
  }
  return user
 }
 function logout(){
  challenge=null
  try{
   localStorage.removeItem(accountKey)
   sessionStorage.removeItem(challengeKey)
  }catch{}
 }
 function setRepo(result){
  slug=result?.full_name?.toLowerCase()||''
  $('actionsHint').hidden=!slug
  $('nextApk').hidden=current!==0||!slug
  if(!slug)return
  const base='https://github.com/'+slug
  $('enableActions').href=base+'/actions'
  $('repoSecrets').href=base+'/settings/secrets/actions'
  $('startTest').href=base+'/actions/workflows/cepview-apk.yml'
  $('repoInfo').textContent='GitHub Actions · '+slug
  $('foundRepo').textContent=(slug==='besaworks/cepview'?'Ana depon':'Kopyan')+' · '+slug
 }
 function accountUI(){
  if(!account)prepareCode()
  $('githubLogin').hidden=!!account
  $('githubAccount').hidden=!account
  $('githubName').textContent=account?'@'+account.login:''
  $('forkHint').hidden=$('retryRepo').hidden=true
  setRepo(null)
 }
 async function checkAccount(){
  if(checking)return
  const job=new AbortController()
  checking=job
  const timer=setTimeout(()=>job.abort(),25000)
  $('checkGithub').disabled=true
  $('retryRepo').hidden=$('forkHint').hidden=true
  status.textContent='GitHub hesabın kontrol ediliyor…'
  try{
   if(!account){
    const user=await login(job.signal)
    job.signal.throwIfAborted()
    account=user
    accountUI()
   }
   status.textContent='CepView depon aranıyor…'
   const result=await github.findRepo(account,job.signal)
   job.signal.throwIfAborted()
   status.textContent=''
   if(result)setRepo(result)
   else $('forkHint').hidden=$('retryRepo').hidden=false
  }catch(e){
   if(checking!==job)return
   status.textContent=job.signal.aborted?'GitHub zamanında yanıt vermedi. Tekrar dene.':e.message
   $('retryRepo').hidden=!account
  }finally{
   clearTimeout(timer)
   if(checking===job){
    checking=null
    $('checkGithub').disabled=false
   }
  }
 }
 function abortCheck(){
  checking?.abort()
  checking=null
  $('checkGithub').disabled=false
 }
 $('checkGithub').onclick=$('retryRepo').onclick=checkAccount
 $('switchGithub').onclick=()=>{
  abortCheck()
  account=null
  saved={}
  if(!direct)address.value=''
  try{localStorage.removeItem('cepview-session-info')}catch{}
  logout()
  status.textContent=''
  accountUI()
 }
 function step(n){
  current=n
  const titles=['GitHub hesabın','Tailscale ile bağlan','APK yükle']
  $('apkStep').textContent='ANDROID TESTİ  ·  '+(n+1)+' / 3'
  $('apkTitle').textContent=titles[n]
  $('githubStep').hidden=n!==0
  $('nextApk').hidden=n!==0||!slug
  $('networkStep').hidden=$('connectApk').hidden=n!==1
  $('uploadStep').hidden=$('sendApk').hidden=n!==2
  $('apkBack').hidden=n===0||apkActive
  $('installGuide').hidden=n===2
  status.textContent=''
  key.value=''
  file.value=''
  selected=null
  $('sendApk').disabled=$('fileInfo').hidden=true
  if(n===2)$('destination').textContent=connected.repo+' · '+connected.origin
  if(!dialog.open)dialog.showModal()
  $('apkTitle').focus({preventScroll:true})
  dialog.scrollTop=0
 }
 $('pickApk').onclick=()=>{
  if(controller)return
  step(connected?2:0)
  if(!connected){
   accountUI()
   if(account)checkAccount()
  }
 }
 $('nextApk').onclick=()=>{
  if(!slug)return
  if(!direct)address.value=slug===saved.repo?saved.origin:''
  step(1)
 }
 $('apkBack').onclick=()=>{
  if(controller||apkActive)return
  connected=null
  step(current-1)
 }
 function busy(active){
  $('apkBack').disabled=$('connectApk').disabled=$('chooseFile').disabled=active
  address.disabled=key.disabled=active
 }
 async function verify(auth,signal){
  const result=await request(auth,'status',{},signal)
  if(result.repository?.toLowerCase()!==auth.repo)
   throw new Error('Oturum bu depoyla eşleşmiyor. Depo adını ve Tailscale adresini kontrol et. Eski bir kopya kullanıyorsan GitHub’da Sync fork ile güncelle.')
 }
 $('connectApk').onclick=async()=>{
  if(controller)return
  controller=new AbortController()
  const {signal}=controller
  busy(true)
  try{
   const auth=parseConnection()
   status.textContent='Oturum ve depo doğrulanıyor…'
   await verify(auth,signal)
   if(signal.aborted)return
   connected=auth
   saved={repo:auth.repo,origin:auth.origin}
   if(!direct){
    try{localStorage.setItem('cepview-session-info',JSON.stringify(saved))}catch{}
   }
   step(2)
  }catch(err){
   if(!signal.aborted)status.textContent=err.message
  }finally{
   controller=null
   busy(false)
  }
 }
 $('chooseFile').onclick=()=>file.click()
 file.onchange=()=>{
  selected=file.files[0]
  $('fileInfo').hidden=!selected
  $('sendApk').disabled=true
  if(!selected)return
  $('fileInfo').textContent=selected.name+' · '+(selected.size/1048576).toFixed(1)+' MiB'
  const ok=/\.apk$/i.test(selected.name)&&selected.size>0&&selected.size<=300*1048576
  $('sendApk').disabled=!ok
  status.textContent=ok?'':'En fazla 300 MiB boyutunda bir .apk dosyası seç.'
 }
 function cancel(){
  abortCheck()
  controller?.abort()
  $('gistLink').value=''
  key.value=file.value=''
  selected=null
  if(!apkActive)connected=null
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
  if(controller||!connected||!selected)return
  controller=new AbortController()
  const {signal}=controller,auth=connected
  busy(true)
  $('sendApk').disabled=true
  const id=++sequence
  let starting=false
  try{
   status.textContent='Oturum yeniden doğrulanıyor…'
   await verify(auth,signal)
   if(signal.aborted)return
   starting=true
   status.textContent='Android hazırlanıyor. İlk açılış birkaç dakika sürebilir.'
   await request(auth,'start',dimensions(),signal)
   status.textContent='APK yükleniyor ve açılıyor…'
   const result=await request(auth,'install',selected,signal)
   if(signal.aborted)return
   file.value=''
   selected=null
   display(true)
   dialog.close()
   notify(result.package+' açıldı')
  }catch(err){
   if(!signal.aborted){
    if(!starting&&!apkActive){connected=null;step(1)}
    status.textContent=err.message
   }
   if(!apkActive&&starting)request(auth,'stop').catch(()=>{})
  }finally{
   controller=null
   busy(false)
   $('sendApk').disabled=!selected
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
  connected=null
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
