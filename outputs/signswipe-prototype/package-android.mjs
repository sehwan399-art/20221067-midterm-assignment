import {readFile,mkdir,copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

// Package only public, offline assets. Never copy credentials or server files.
const root=fileURLToPath(new URL('.',import.meta.url));
const html=await readFile(join(root,'index.html'),'utf8');
const cards=Function('return '+html.match(/const cards=(\[[\s\S]*?\n\];)/)[1])();
await mkdir(join(root,'dist/assets/audio'),{recursive:true});
for(const file of ['index.html','quiz.js','quiz.css','options.js','options.css','interactions.js','interactions.css','tutorial.js','tutorial.css','accessibility.js','accessibility.css'])await copyFile(join(root,file),join(root,'dist',file));
for(let i=1;i<=cards.length;i++){
  const stem=`sign-${String(i).padStart(2,'0')}`;
  const audio=await readFile(join(root,`assets/audio/${stem}.wav`));
  if(audio.length<1000||audio.toString('ascii',0,4)!=='RIFF')throw Error(`Invalid audio: ${stem}`);
  await copyFile(join(root,`assets/${stem}.png`),join(root,`dist/assets/${stem}.png`));
  await copyFile(join(root,`assets/audio/${stem}.wav`),join(root,`dist/assets/audio/${stem}.wav`));
}
await copyFile(join(root,'assets/seoul-signs-contact-sheet.png'),join(root,'dist/assets/seoul-signs-contact-sheet.png'));
console.log(`Offline Android assets ready: ${cards.length} photos and voices, Learn/All/Review/Quiz. No API key required.`);
