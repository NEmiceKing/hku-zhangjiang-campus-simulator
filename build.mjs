import {build} from 'esbuild'
import fs from 'node:fs'
const js=await build({entryPoints:['game.js'],bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl'},legalComments:'inline'})
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')))
