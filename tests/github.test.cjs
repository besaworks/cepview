const {test} = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const src=fs.readFileSync(__dirname+'/../github.js','utf8')
const root={id:1503579083,owner:{id:71197619},full_name:'besaworks/cepview'}
const fork={id:123,owner:{id:42},full_name:'tester/mobile'}
function fixture(...responses){
 const fetch=async(url,opts)=>{
  assert.equal(opts.credentials,'omit')
  const [path,data,status=200]=responses.shift()
  assert.equal(url,'https://api.github.com/'+path)
  return {ok:status===200,status,json:async()=>data}
 }
 return vm.runInNewContext(src+';github',{fetch})
}
const main=['repos/besaworks/cepview',root]
const first='repos/besaworks/cepview/forks?per_page=100&page=1'
const signal=new AbortController().signal
test('owner selects original without requesting forks',async()=>{
 assert.equal(await fixture(main).findRepo(root.owner,signal),root)
})
test('renamed personal fork on a later page',async()=>{
 const gh=fixture(main,[first,Array(100).fill({owner:{id:15}})],[first.slice(0,-1)+'2',[fork]])
 assert.equal(await gh.findRepo(fork.owner,signal),fork)
})
test('only a complete empty search offers a fork',async()=>{
 assert.equal(await fixture(main,[first,[fork]]).findRepo({id:11},signal),null)
 for(const status of [403,404,429,500]){
  await assert.rejects(fixture(main,[first,[],status]).findRepo(fork.owner,signal))
 }
})
test('single use proof must match the unlisted gist and returns only public account fields', async()=>{
 const id='f'.repeat(32), url='https://gist.github.com/tester/'+id
 const proof={code:'cepview-123',expires:Date.now()+60000}
 const owner={id:42,login:'tester',url:'unused'}
 const data={owner,public:false,files:{test:{content:proof.code+'\n'}}}
 const verify=(gist,link=url,p=proof)=>fixture(['gists/'+id,gist]).verifyGist(link,p,signal)
 const result=await verify(data)
 assert.deepEqual({...result},{id:42,login:'tester'})
 await assert.rejects(verify(data,'https://example.org/'+id))
 await assert.rejects(verify({...data,public:true}))
 await assert.rejects(verify({...data,owner:null}))
 await assert.rejects(verify(data,url,{...proof,expires:0}))
 await assert.rejects(verify(data,url,{...proof,code:'other'}))
})
