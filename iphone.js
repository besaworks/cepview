'use strict'
// The bars of Safari and Chrome on an iPhone, measured on iOS 26 at 402 × 874.
// They float over the page, so each layout also tells where the site is shown.
const iosPaths={
 share:'M8 9H5.500v12h13V9H16M12 15V2.500M8.200 6 12 2.200 15.800 6',
 book:'M12 6.500C10 4.500 6.500 4 2.500 4.500V19c4-.5 7.500 0 9.500 1.800C14 19 17.500 18.500 21.500 19V4.500C17.500 4 14 4.500 12 6.500ZM12 6.500V20.500',
 windows:'M8 8h13v13H8zM16.500 8V3.500h-13v13H8',
 lines:'M2 5.500h20M2 12h20M2 18.500h14',
 safariReload:'M20 13a8 8 0 1 1-8-8h2M11 1.500 14.500 5 11 8.500',
 chromeReload:'M20 13.500a8 8 0 1 1-2.300-7M20 2.500v5.500h-5.500',
 left:'M21 12H3.500M11 4.500 3.500 12l7.500 7.500',
 right:'M3 12h17.500M13 4.500 20.500 12 13 19.500',
 mic:'M12 2.500a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0v-6a3 3 0 0 1 3-3ZM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3.500M8.500 21.500h7',
 lens:'M16.500 13a7 7 0 1 1-5-8.800M14.500 15.500 21 22M18.500 2q.5 4 4 4.500-3.500.5-4 4.500-.5-4-4-4.500 3.500-.5 4-4.500Z',
 more:'M4 11.200v1.600M12 11.200v1.600M20 11.200v1.600M3.200 12h1.600M11.200 12h1.600M19.200 12h1.600'
}

function iosBars(browser,position,landscape){
 const key=(icon,size=27)=>`<span class="key">${iconMarkup(icon,size)}</span>`
 const button=(action,name,icon,size=27)=>`<button data-action="${action}" title="${name}" aria-label="${name}">${iconMarkup(icon,size)}</button>`
 const back=icon=>button('back','Geri',icon),forward=icon=>button('forward','İleri',icon)
 const share=button('external','Yeni sekmede aç','share',31)
 const address='<button class="site" data-action="home" title="Adresi değiştir"></button>'
 if(browser==='Safari'){
  const pill=`<div class="pill">${key('lines',23)}${address}${button('reload','Yenile','safariReload',23)}</div>`
  const keys=back('back')+forward('forward')+share+key('book',30)+key('windows')
  if(landscape)return `<div class="header"><div class="row"><div class="round">${back('back')}</div><div class="round">${key('book',31)}</div>${pill}<div class="round group">${share}${key('plus',28)}${key('windows',29)}</div></div>
   <div class="strip"><span>Sekme</span><span>Sekme</span><span>Sekme</span><span class="current">${key('close',15)}<b class="title"></b></span></div></div>`
  if(position==='compact')return `<div class="floating"><div class="glass">${back('back')}</div>${pill}<div class="glass">${key('windows')}</div></div>`
  if(position==='top')return `${pill}<div class="glass keys">${keys}</div>`
  return `<div class="panel">${pill}<div class="keys">${keys}</div></div>`
 }
 const more=key('more',28),count='<span class="key"><b class="count">2</b></span>',plus=`<span class="key plus">${iconMarkup('plus',24)}</span>`
 const pill=`<div class="pill">${address}${landscape?key('mic',22):''}</div>`
 return landscape
  ?`<div class="line">${button('reload','Yenile','chromeReload',25)}${pill}${share}${more}</div><div class="rail">${key('lens')}${count}${plus}${forward('right')}${back('left')}</div>`
  :`<div class="line">${share}${pill}${more}</div><div class="rail">${back('left')}${forward('right')}${plus}${count}${key('lens')}</div>`
}

// The room the bars leave for the site, from each edge of the screen. `camera` is
// the height of the status bar, which moves to the sides when the phone is turned.
function iosSite(browser,position,landscape,camera,se){
 const safari=browser==='Safari',top=position==='top'
 if(landscape)return safari
  ?{top:110,right:0,bottom:0,left:0}
  :{top:top?62:0,right:se?56:68,bottom:top?0:62,left:0}
 if(!safari)return {top:camera+(top?53:0),right:0,bottom:(se?46:68)+(top?0:62),left:0}
 return {
  top:camera+(top?se?60:56:0),right:0,left:0,
  bottom:position==='compact'?(se?72:84):top?(se?68:76):144
 }
}
