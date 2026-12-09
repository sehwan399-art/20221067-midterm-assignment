import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { TypecastClient } from "@neosapience/typecast-js";

const root = fileURLToPath(new URL(".", import.meta.url));
let voiceLookup;
async function resolveEungyeong(){
  if(!voiceLookup)voiceLookup=client.getVoicesV3({model:"ssfm-v30"}).then(voices=>{
    const voice=voices.find(v=>v.voice_name?.kor==="은경"||v.voice_name?.eng?.toLowerCase()==="eungyeong");
    if(!voice)throw new Error("Eungyeong voice not found");
    const configured=process.env.TYPECAST_EUNGYEONG_VOICE_ID;
    if(configured&&configured!==voice.voice_id)throw new Error("Configured voice does not match Eungyeong");
    return voice.voice_id;
  }).catch(error=>{voiceLookup=null;throw error});
  return voiceLookup;
}
const client = process.env.TYPECAST_API_KEY ? new TypecastClient({
  apiKey: process.env.TYPECAST_API_KEY,
  source: "api-page",
  generatedBy: "codex",
}) : null;
const mime = {".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".png":"image/png", ".wav":"audio/wav"};
const keywordAudio=new Map();
async function generateKeyword(text){
  const voiceId=await resolveEungyeong();
  const audio=await client.textToSpeech({text,model:"ssfm-v30",voice_id:voiceId,language:"kor",prompt:{emotion_type:"preset",emotion_preset:"normal",emotion_intensity:1},output:{audio_format:"wav",audio_tempo:.95,remove_silence_ms:100}});
  const buffer=Buffer.from(audio.audioData);
  if(buffer.length<1000||buffer.toString('ascii',0,4)!=='RIFF')throw new Error('Invalid audio');
  return buffer;
}
function getKeywordAudio(text){
  if(!keywordAudio.has(text)){
    if(keywordAudio.size>=100)keywordAudio.delete(keywordAudio.keys().next().value);
    keywordAudio.set(text,generateKeyword(text).catch(()=>generateKeyword(text)).catch(error=>{keywordAudio.delete(text);throw error}));
  }
  return keywordAudio.get(text);
}
function reply(res,status,body){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify(body))}
async function tts(req,res){
  if(!client)return reply(res,503,{error:"Typecast is not configured."});
  let body="";for await(const chunk of req)body+=chunk;
  let text;try{if(req.method==='GET')text=new URL(req.url,'http://localhost').searchParams.get('text');else ({text}=JSON.parse(body||"{}"))}catch{return reply(res,400,{error:"Invalid request."})}
  if(typeof text!=="string"||!text.trim()||text.length>2000)return reply(res,400,{error:"Invalid text."});
  try{const audio=await getKeywordAudio(text.trim());res.writeHead(200,{"Content-Type":"audio/wav","Cache-Control":"no-store","X-Voice-Name":"Eungyeong"});res.end(audio)}
  catch{console.error("Typecast Eungyeong request failed.");reply(res,502,{error:"Audio generation failed."})}
}
createServer(async(req,res)=>{
  if((req.method==="POST"&&req.url==="/api/tts")||(req.method==="GET"&&req.url.startsWith('/api/tts?')))return tts(req,res);
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{return reply(res,400,{error:"Invalid request."})}
  const path=normalize(join(root,pathname==="/"?"index.html":pathname));
  if(req.method!=="GET"||!path.startsWith(root)||path.slice(root.length).split(/[\\/]/).some(part=>part.startsWith('.')||part==='node_modules'))return reply(res,404,{error:"Not found."});
  try{if(!statSync(path).isFile())return reply(res,404,{error:"Not found."})}catch{return reply(res,404,{error:"Not found."})}
  const stream=createReadStream(path);stream.on('error',()=>res.destroy());
  res.writeHead(200,{"Content-Type":mime[extname(path)]||"application/octet-stream"});stream.pipe(res);
}).listen(Number(process.env.PORT||4173),()=>console.log("SignSwipe prototype: http://localhost:4173"));
