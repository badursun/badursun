import fs from 'node:fs';
import { render } from './render.mjs';
const cfg=JSON.parse(fs.readFileSync('profile.json'));
const sources={};
function data(key,buf){sources[key]='data:image/svg+xml;base64,'+Buffer.from(buf).toString('base64')}
for(const d of ['gallery/cards','profile/assets']) {
 for (const f of fs.readdirSync(d)) if(f.endsWith('.svg'))data(d+'/'+f,fs.readFileSync(d+'/'+f));
}
const primary=cfg.theme.handwriting;
cfg.theme.handwriting=primary==='caveat'?'nothing-you-could-do':'caveat';
render(cfg,{},(name,body)=>{
 if(/^(letter|closing)/.test(name))data('alt/'+name+'.svg',body);
});
const article=fs.readFileSync('README.md','utf8').replaceAll('srcset="','data-file="').replaceAll(' src="',' data-file="').replaceAll('<a href="','<a target="_blank" rel="noopener noreferrer" href="');
const html=fs.readFileSync('profile/preview.template.html','utf8').replace('<!-- CONTENT -->',()=>article).replace('/* SOURCES */',()=>JSON.stringify(sources));
fs.writeFileSync('profile-preview.html',primary==='caveat'?html:html.replace('>Caveat</option><option value="alt">Nothing You Could Do<','>Nothing You Could Do</option><option value="alt">Caveat<'));
