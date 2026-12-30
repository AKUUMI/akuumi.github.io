import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import current from './lastmod.json' with {type:'json'}

const origin = 'https://akuumi.github.io'
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim()
const before = process.env.BEFORE
let previous = {}
if(before && !/^0+$/.test(before)){
  const file = '.source/lastmod.json'
  if(git('ls-tree','--name-only',before,file)) previous = JSON.parse(git('show',before+':'+file))
}
const paths = Object.keys(current).filter(path=>previous[path]?.hash!==current[path].hash)
if(!paths.length) process.exit(0)
const key = readdirSync('.').find(file=>/^[a-f0-9]{32}\.txt$/.test(file))?.slice(0,-4)
if(!key || readFileSync(key+'.txt','utf8').trim()!==key)throw Error('Clave IndexNow incorrecta')
const urlList = paths.map(path=>new URL(path,origin).href)
if(urlList.some(url=>new URL(url).origin!==origin))throw Error('URL fuera del sitio')
console.log(urlList)
if(process.argv.includes('--dry-run'))process.exit(0)

// Espera a que Pages sirva el contenido del commit, incluso con caché.
async function published(path){
  const result = await fetch(origin+path+'?deploy='+process.env.GITHUB_SHA,{signal:AbortSignal.timeout(15000)})
  const normalize = text=>text.replaceAll('\r\n','\n').trim()
  return result.ok && normalize(await result.text())===normalize(readFileSync('.'+path+'index.html','utf8'))
}
for(let attempt=0;attempt<30;attempt++){
  if(git('ls-remote','origin','refs/heads/main').split(/\s/)[0]!==process.env.GITHUB_SHA)process.exit(0)
  if((await Promise.all(paths.map(published))).every(Boolean)){
    const response=await fetch('https://api.indexnow.org/indexnow',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({host:new URL(origin).hostname,key,urlList})
    })
    console.log('IndexNow',response.status)
    if(!response.ok)throw Error(await response.text())
    process.exit(0)
  }
  await wait(20000)
}
throw Error('El contenido publicado no coincide con la compilación')
