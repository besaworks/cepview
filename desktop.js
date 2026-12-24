'use strict'
// Makes the window of a same-origin preview answer like a browser on a computer.
// The vendor stays real: Flutter picks the drawing engine by it.
function actAsDesktop(view,mac,screenSize){
 const {navigator}=view,real=navigator.userAgent
 const define=(object,values)=>{
  for(const [name,get] of Object.entries(values))Object.defineProperty(object,name,{configurable:true,get})
 }
 const chrome=real.match(/Chrome\/(\d+)/)?.[1]||'143',safari=real.match(/Version\/([\d.]+).*Safari/)?.[1]||'26.2'
 const userAgent=mac
  ?`Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${safari} Safari/605.1.15`
  :`Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chrome}.0.0.0 Safari/537.36`
 const hints={brands:[{brand:'Chromium',version:chrome},{brand:'Google Chrome',version:chrome}],mobile:false,platform:'Windows'}
 define(navigator,{
  userAgent:()=>userAgent,
  appVersion:()=>userAgent.slice(8),
  platform:()=>mac?'MacIntel':'Win32',
  maxTouchPoints:()=>0,
  userAgentData:()=>mac?undefined:{...hints,toJSON:()=>hints,
   getHighEntropyValues:async()=>({...hints,platformVersion:'15.0.0',architecture:'x86',bitness:'64',model:'',wow64:false})}
 })
 define(view.screen,{
  width:()=>screenSize().width,height:()=>screenSize().height,
  availWidth:()=>screenSize().width,availHeight:()=>screenSize().availHeight
 })
 if(view.screen.orientation)define(view.screen.orientation,{type:()=>'landscape-primary',angle:()=>0})

 // Sites look for these names to recognise a phone.
 const sensors=['Sensor','SensorErrorEvent','Accelerometer','LinearAccelerationSensor','GravitySensor','Gyroscope','Magnetometer','AbsoluteOrientationSensor','RelativeOrientationSensor']
 const missing=['ontouchstart','ontouchmove','ontouchend','ontouchcancel','orientation','onorientationchange']
 if(mac)missing.push(...sensors,'ondeviceorientation','ondeviceorientationabsolute','ondevicemotion','DeviceOrientationEvent','DeviceMotionEvent','TouchEvent','Touch','TouchList')
 for(const object of [view,view.Document.prototype,view.HTMLElement.prototype,view.SVGElement.prototype,view.Element.prototype])
  for(const name of missing)delete object[name]
 delete view.Navigator.prototype.standalone
 delete view.DeviceOrientationEvent?.requestPermission
 delete view.DeviceMotionEvent?.requestPermission

 // Chrome on a computer knows the sensors, but reports that there are none.
 if(view.Sensor)view.Sensor.prototype.start=function(){
  view.setTimeout(()=>this.dispatchEvent(new view.SensorErrorEvent('error',{
   error:new view.DOMException('Could not connect to a sensor','NotReadableError')
  })))
 }

 const matchMedia=view.matchMedia
 view.matchMedia=query=>matchMedia.call(view,desktopQuery(String(query)))

 // A finger reports itself as the mouse, also in coalesced events.
 const pointer=view.PointerEvent.prototype
 const read=name=>Object.getOwnPropertyDescriptor(pointer,name).get
 const type=read('pointerType'),isTouch=event=>type.call(event)==='touch'
 for(const [name,value] of [['pointerType','mouse'],['width',1],['height',1]]){
  const get=read(name)
  Object.defineProperty(pointer,name,{configurable:true,get(){return isTouch(this)?value:get.call(this)}})
 }
 useMouse(view,isTouch)
}

// Rewrites the parts of a media query that ask for the kind of input or window.
function desktopQuery(query){
 const answers={pointer:'fine',hover:'hover','display-mode':'browser'}
 return query.replace(/\(\s*(?:any-)?(pointer|hover|display-mode)\s*(?::\s*([\w-]+)\s*)?\)/gi,(_,name,value)=>
  !value||value.toLowerCase()===answers[name.toLowerCase()]?'(min-width:0px)':'(min-width:999999px)')
}

// Turns one finger into the left button and two fingers into the wheel. Where a
// site leaves scrolling to the browser, one finger still scrolls the page.
function useMouse(view,isTouch){
 const {document}=view
 const listen=(names,handler)=>names.forEach(name=>view.addEventListener(name,handler,{capture:true,passive:false}))
 const block=event=>event.stopImmediatePropagation()
 let down=null,fingers=null,lastTouch=-Infinity

 const mouse=(type,touch,buttons)=>{
  const target=type==='mousedown'?touch.target:document.elementFromPoint(touch.clientX,touch.clientY)||document.documentElement
  return target.dispatchEvent(new view.MouseEvent(type,{
   bubbles:true,cancelable:true,composed:true,view,detail:type==='mousemove'?0:1,buttons,
   clientX:touch.clientX,clientY:touch.clientY,screenX:touch.screenX,screenY:touch.screenY
  }))
 }
 const release=()=>{
  if(down?.mouse)mouse('mouseup',down.touch,0)
  down=null
 }
 // The native pointer goes on after a second finger lands; the site hears it end.
 const cancel=()=>{
  if(!down)return
  const {id,target,touch}=down
  target.dispatchEvent(new view.PointerEvent('pointercancel',{
   bubbles:true,composed:true,pointerId:id,pointerType:'mouse',isPrimary:true,clientX:touch.clientX,clientY:touch.clientY
  }))
  release()
 }
 const measure=([a,b])=>({
  x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
  gap:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
 })
 const wheel=touches=>{
  const now=measure(touches),{start,last}=fingers
  if(!fingers.mode){
   const pinch=Math.abs(now.gap-start.gap),pan=Math.hypot(now.x-start.x,now.y-start.y)
   if(Math.max(pinch,pan)<fingers.slop)return false
   fingers.mode=pinch>pan?'pinch':'pan'
  }
  const pinch=fingers.mode==='pinch'
  fingers.last=now
  const moved=pinch?last.gap!==now.gap:last.x!==now.x||last.y!==now.y
  if(moved)fingers.held=!fingers.target.dispatchEvent(new view.WheelEvent('wheel',{
   bubbles:true,cancelable:true,composed:true,view,clientX:now.x,clientY:now.y,
   deltaX:pinch?0:last.x-now.x,deltaY:pinch?last.gap-now.gap:last.y-now.y
  }))
  return fingers.held
 }

 listen(['deviceorientation','deviceorientationabsolute','devicemotion','orientationchange'],block)
 listen(['pointerdown'],event=>{
  if(!event.isTrusted||!isTouch(event))return
  if(!event.isPrimary)return block(event)
  down={id:event.pointerId,target:event.target,event}
  // A mouse is not tied to the element it was pressed on.
  if(event.target.hasPointerCapture?.(event.pointerId))event.target.releasePointerCapture(event.pointerId)
 })
 listen(['pointermove','pointerup'],event=>{
  if(event.isTrusted&&isTouch(event)&&event.pointerId!==down?.id)block(event)
 })
 listen(['pointercancel'],event=>{
  if(!event.isTrusted||!isTouch(event))return
  if(event.pointerId===down?.id)release()
  else block(event)
 })
 // Touch events follow their pointer events, as mouse events do on a computer.
 listen(['touchstart'],event=>{
  block(event)
  if(event.touches.length===1&&down){
   down.touch=event.touches[0]
   down.mouse=!down.event.defaultPrevented
   down.held=down.mouse&&!mouse('mousedown',down.touch,1)
  }else if(event.touches.length===2){
   cancel()
   const start=measure(event.touches)
   fingers={start,last:start,target:event.touches[0].target,slop:start.gap*.05}
  }
 })
 listen(['touchmove'],event=>{
  block(event)
  if(fingers){
   if(event.touches.length===2&&wheel(event.touches)&&event.cancelable)event.preventDefault()
  }else if(down?.touch){
   down.touch=event.touches[0]
   if(down.mouse)mouse('mousemove',down.touch,1)
   // The site drags by itself, so the browser must not scroll.
   if(down.held&&event.cancelable)event.preventDefault()
  }
 })
 listen(['touchend','touchcancel'],event=>{
  block(event)
  lastTouch=event.timeStamp
  if(event.touches.length<2)fingers=null
  if(!event.touches.length&&down?.touch){
   down.touch=event.changedTouches[0]
   release()
  }
 })
 // The browser repeats a tap as mouse events, which have been sent already.
 listen(['mousemove','mousedown','mouseup'],event=>{
  if(event.isTrusted&&event.timeStamp-lastTouch<1000)block(event)
 })
}
