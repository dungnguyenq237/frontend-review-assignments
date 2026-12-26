// Static build for GitHub Pages: lessons + editor only (grading needs the local backend).
const fs=require('node:fs'),path=require('node:path')
const out=path.join(__dirname,'dist')
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out)
const rel=s=>s.replace(/(["'`])\/(lessons|grade|session|references|quiz)\1/g,'$1$2.json$1').replace(/\.json\.json/g,'.json')
let js=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'app.js')],bundle:true,write:false,minify:true,logLevel:'silent'}).outputFiles[0].text
fs.writeFileSync(path.join(out,'app.js'),rel(js))
fs.writeFileSync(path.join(out,'lessons.json'),JSON.stringify(require('./server.cjs').items))
fs.writeFileSync(path.join(out,'references.json'),require('./server.cjs').references())
fs.writeFileSync(path.join(out,'quiz.json'),JSON.stringify(require('./quiz.cjs').load()))
fs.copyFileSync(path.join(__dirname,'style.css'),path.join(out,'style.css'))
fs.writeFileSync(path.join(out,'index.html'),fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace(/^\uFEFF/,'').replace('href="/style.css"','href="style.css"').replace('src="/app.js"','src="app.js"'))
