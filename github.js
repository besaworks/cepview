'use strict'
// Repository discovery is for navigation only. The workflow and the runner
// independently enforce ownership and session authentication.
const github = (()=>{
 const source='besaworks/cepview'
 async function get(path,signal){
  let response
  try{
   response=await fetch('https://api.github.com/'+path,{
    signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
    headers:{Accept:'application/vnd.github+json'}
   })
  }catch(e){
   if(signal.aborted)throw e
   throw new Error('GitHub’a ulaşılamadı. Bağlantını kontrol edip tekrar dene.')
  }
  if(response.status===403||response.status===429)
   throw new Error('GitHub istekleri sınırladı. Bir süre sonra tekrar dene.')
  if(!response.ok)throw new Error('GitHub bilgileri alınamadı. Bağlantıyı kontrol edip tekrar dene.')
  return response.json()
 }
 async function findRepo(account,signal){
  const root=await get('repos/'+source,signal)
  if(root.id!==1503579083||!root.owner?.id||!Number.isSafeInteger(account.id))
   throw new Error('CepView deposu veya GitHub hesabı doğrulanamadı.')
  if(root.owner.id===account.id)return root
  // Follow the fork network instead of assuming that the repository is named cepview.
  for(let page=1;;page++){
   const forks=await get('repos/'+source+'/forks?per_page=100&page='+page,signal)
   if(!Array.isArray(forks))throw new Error('Kopyalar kontrol edilemedi.')
   const match=forks.find(f=>f.owner?.id===account.id)
   if(match)return match
   if(forks.length<100)return null
  }
 }
 async function verifyGist(link,proof,signal){
  const match=link.trim().match(/^https:\/\/gist\.github\.com\/[\w-]+\/([\da-f]{32})\/?(?:[?#].*)?$/i)
  if(!match)throw new Error('Oluşturduğun Gist’in tam bağlantısını yapıştır.')
  const gist=await get('gists/'+match[1],signal)
  const files=Object.values(gist.files||{})
  if(gist.public!==false||!Number.isSafeInteger(gist.owner?.id)||!gist.owner.login||
     files.length!==1||files[0].truncated||files[0].content?.trim()!==proof.code||
     Date.now()>=proof.expires)
   throw new Error('Gizli Gist’e yalnızca bu ekrandaki geçerli kodu yapıştırıp tekrar dene.')
  return {id:gist.owner.id,login:gist.owner.login}
 }
 return {findRepo,verifyGist}
})()
