const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8');
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
let fakeT=0;const els={};
function mk(id){
  const e={id,_html:'',textContent:'',hidden:false,className:'',dataset:{},style:{setProperty(){}},attrs:{},listeners:{},children:[],
    classList:{_s:new Set(),add(...c){c.forEach(x=>this._s.add(x))},remove(...c){c.forEach(x=>this._s.delete(x))},toggle(c,v){(v??!this._s.has(c))?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},
    setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]},
    addEventListener(t,f){(this.listeners[t]=this.listeners[t]||[]).push(f)},
    append(...c){this.children.push(...c)}, focus(){}, scrollIntoView(){},remove(){},
    querySelector(){return null}, querySelectorAll(){return []}, closest(){return null},
  };
  Object.defineProperty(e,'innerHTML',{get(){return this._html},set(v){this._html=v;this.children=[]}});
  return e;
}
ids.forEach(i=>els[i]=mk(i));
const inputs={cmdset:['robot','ok'].map(v=>Object.assign(mk(''),{value:v})),speed:['yavas','normal','hizli'].map(v=>Object.assign(mk(''),{value:v}))};
const tools=['bardak','hedef','kaya','robot','sil'].map(t=>Object.assign(mk(''),{dataset:{tool:t}}));
const document={getElementById:i=>els[i]||(els[i]=mk(i)),querySelectorAll:s=>{const m=s.match(/name=(\w+)/);if(m)return inputs[m[1]]||[];if(s==='.tool')return tools;if(s==='.dlg')return ['lvlDlg','helpDlg','setDlg','egtDlg','askDlg'].map(i=>els[i]);return [];},querySelector:()=>null,addEventListener(){},createElement:t=>mk(''),body:mk('body'),documentElement:{requestFullscreen:()=>Promise.resolve()}};
const ctx={document,console,setTimeout,clearTimeout,Promise,Math,JSON,Object,Array,String,Number,Set,Map,
  performance:{now:()=>fakeT},requestAnimationFrame:cb=>setImmediate(()=>{fakeT+=60;cb(fakeT)}),
  matchMedia:()=>({matches:false}),localStorage:{_d:{},getItem(k){return this._d[k]??null},setItem(k,v){this._d[k]=v}},
  speechSynthesis:{getVoices:()=>[],speak(){},cancel(){}},SpeechSynthesisUtterance:function(){},
  window:{},navigator:{},addEventListener(){}};
ctx.window=ctx;ctx.self=ctx;
vm.createContext(ctx);
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
vm.runInContext(scripts.join('\n;\n'),ctx,{filename:'page.js'});
const click=id=>{const e=els[id]; if(e.onclick) e.onclick({target:e}); else throw new Error('no onclick '+id)};
const pal=c=>els.palette.listeners.click[0]({target:{closest:()=>({dataset:{cmd:c}})}});
const cell=k=>els.stage.listeners.click[0]({target:{closest:()=>({dataset:{cell:k}})}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const bub=()=>els.bubble.children.map(c=>c.textContent).join('|');
async function waitIdle(){for(let i=0;i<20000;i++){await sleep(2); if(!els.runBtn.hidden) return;} throw new Error('timeout')}
const ev=x=>vm.runInContext(x,ctx);
const fc=c=>els.fbCmds.listeners.click[0]({target:{closest:()=>({dataset:{fcmd:c}})}});
async function qIdle(){let q=0;for(let i=0;i<40000;i++){await sleep(2); if(!document.body.classList.contains('running')){if(++q>150)return;} else q=0;} throw new Error('q timeout')}
(async()=>{
  // SVG yedekte robotun karesine dokun: vinç demosu
  const cellClick=k=>els.stage.listeners.click[0]({target:{closest:()=>({dataset:{cell:k}})}});
  const g0=JSON.stringify(ev('1')); cellClick('1,4'); await sleep(20); console.log('demo bubble:', bub(), '| running class', document.body.classList.contains('running'));
  await qIdle(); console.log('demo done, bubble hidden', els.bubble.hidden);
  cellClick('2,2'); await sleep(20); console.log('other cell no demo:', document.body.classList.contains('running'));
  click('matFullBtn'); console.log('mfull', document.body.classList.contains('mfull'), 'bar cmds', (els.fbCmds.innerHTML.match(/data-fcmd="(\w+)"/g)||[]).length, '|', bub());
  fc('ileri'); fc('al'); fc('ileri'); fc('birak'); await qIdle(); console.log('free L1:', els.bubble.className, bub(), '| prog', els.prog.innerHTML.slice(0,60));
  click('fbReset'); console.log('reset:', bub());
  fc('sol'); fc('ileri'); fc('ileri'); await qIdle(); console.log('edge err:', els.bubble.className, bub());
  click('fbReset'); ['ileri','al','ileri','birak'].forEach(pal); click('fbRun'); await sleep(30); console.log('fbRun while running:', els.fbRun.textContent);
  fc('sag'); await waitIdle(); await sleep(50); console.log('after run:', bub(), '| fbRun', els.fbRun.textContent);
  click('fbExit'); console.log('exit mfull', document.body.classList.contains('mfull'));
  process.exit(0);
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
