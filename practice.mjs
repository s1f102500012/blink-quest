import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('./web/'+name,import.meta.url),'utf8');
const js=['flight','sky','app'].map(name=>read(name+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n');
const html=read('index.html').replace('%%READY%%','no').replace('%%TOKEN%%','')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace('<script type="module" src="app.mjs"></script>',()=>'<script type="module">'+js+'</script>');
writeFileSync(new URL('Blink-Quest.html',import.meta.url),html)
