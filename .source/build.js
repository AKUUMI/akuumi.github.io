import {build} from 'vite'
import {readFileSync,writeFileSync,mkdirSync,rmSync,readdirSync} from 'node:fs'
import {renderToString} from 'react-dom/server'
import {createElement} from 'react'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import pages from './src/pages.json' with {type:'json'}
import person from './person.json' with {type:'json'}

const read = file => readFileSync(file,'utf8')
const base = 'https://akuumi.github.io/'
const config = {base:'./',build:{assetsDir:''}}
mkdirSync('.server/public',{recursive:true})
for(const file of ['damask.svg','bow.svg','lace.svg']){
  writeFileSync('.server/public/'+file,readFileSync('../'+file))
}
await build({...config,publicDir:'.server/public'})
const style = readdirSync('..').find(name=>/^index-.*\.css$/.test(name))
const compiledStyle = readdirSync('dist').find(name=>name.endsWith('.css'))
if(read('dist/'+compiledStyle).trim()!==read('../'+style).trim())throw Error('Revisar cambios de CSS')
const template = read('dist/index.html').replace(compiledStyle,style)
await build({publicDir:false,build:{ssr:'src/main.tsx',outDir:'.server/render'}})
const {App} = await import(pathToFileURL(resolve('.server/render/main.js')).href)
const site = {'@type':'WebSite','@id':base+'#website',url:base,name:person.name,author:{'@id':person['@id']}}
for(const [path,[title,description]] of Object.entries(pages)){
  const url = new URL(path,base).href
  const profile = path === '/sobre-mi/'
  const page = {
    '@type':profile?'ProfilePage':'WebPage',url,name:title,description,inLanguage:'es-MX',
    isPartOf:{'@id':site['@id']},...(profile?{mainEntity:{'@id':person['@id']}}:{})
  }
  const graph = {'@context':'https://schema.org','@graph':[person,site,page]}
  const initial = path.slice(1,-1) || 'inicio'
  const content = renderToString(createElement(App,{initial}))
  const html = template
    .replace('<div id="root"></div>',()=>'<div id="root">'+content+'</div>')
    .replace(/<title>.*?<\/title>/, '<title>'+title+'</title>')
    .replace(/<link rel="canonical".*?>/, '<link rel="canonical" href="'+url+'" />')
    .replace(/<meta (name|property)="([^"]+)" content="([^"]*)"\s*\/>/g,(tag,attr,key)=>{
      if(path!=='/' && key==='msvalidate.01')return ''
      const value = {title,description,url,type:profile?'profile':'website'}[key.split(':').pop()]
      return value ? '<meta '+attr+'="'+key+'" content="'+value.replaceAll('&','&amp;').replaceAll('"','&quot;')+'" />' : tag
    })
    .replace(/<script type="application\/ld\+json">.*?<\/script>/,()=>'<script type="application/ld+json">'+JSON.stringify(graph)+'</script>')
  mkdirSync('..'+path,{recursive:true})
  writeFileSync('..'+path+'index.html',html.replace(/ +\n/g,'\n').trimEnd()+'\n')
}
for(const file of readdirSync('..')){
  if(/^index-.*\.js$/.test(file))rmSync('../'+file)
}
for(const file of readdirSync('dist')){
  if(file.endsWith('.js'))fsCopy(file)
}
function fsCopy(file){
  writeFileSync('../'+file,readFileSync('dist/'+file))
}

import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'

// Una nueva huella del bundle no implica que haya cambiado el contenido.
const manifest = 'lastmod.json'
const previous = existsSync(manifest) ? JSON.parse(read(manifest)) : {}
const revisions = {}
const today = new Date().toISOString().slice(0,10)
const entries = Object.keys(pages).map(path=>{
  const html = read('..'+path+'index.html').replace(/<script type="module"[^>]+><\/script>/g,'')
  const hash = createHash('sha256').update(html).digest('hex')
  const date = previous[path]?.hash===hash ? previous[path].date : today
  revisions[path] = {hash,date}
  return '  <url><loc>'+new URL(path,base).href+'</loc><lastmod>'+date+'</lastmod></url>'
})
writeFileSync(manifest,JSON.stringify(revisions,null,2)+'\n')
writeFileSync('../sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries,
  '</urlset>',''
].join('\n'))
