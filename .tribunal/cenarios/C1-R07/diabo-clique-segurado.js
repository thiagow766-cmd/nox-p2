const path=require('path'),http=require('http'),fs=require('fs');
const g=require('child_process').execSync('npm root -g',{encoding:'utf8'}).trim();
let pw;try{pw=require('playwright')}catch(e){pw=require(path.join(g,'playwright'))}
const R='/home/user/nox-p2';
(async()=>{
 const srv=http.createServer((q,r)=>{let p=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'text/html; charset=utf-8');r.end(d)})});
 await new Promise(z=>srv.listen(0,'127.0.0.1',z));
 const b=await pw.chromium.launch(),c=await b.newContext({serviceWorkers:'block',locale:'pt-BR',viewport:{width:1536,height:864}});
 await c.route('**/*',x=>new URL(x.request().url()).hostname==='127.0.0.1'?x.continue():x.abort());
 const p=await c.newPage();await p.goto('http://127.0.0.1:'+srv.address().port+'/#contagem');await p.waitForTimeout(1500);
 const prep=async()=>{await p.evaluate(()=>{M.contagem={};const d=contData;const k=contDia(d,true);k.lojas={'1':{pal:6},'2':{pal:4}};salvar();desenhar();window.__n=0;if(!window.__w){window.__w=1;const o=baixarArquivo;window.baixarArquivo=()=>{window.__n++}; window.gerarPdf=()=>({output:()=>new ArrayBuffer(1)})}});};
 for(const hold of [0,120]){
  await prep(); await p.focus('#ctTodos'); await p.keyboard.type('kel');
  const bx=await p.locator('#ctPdf').boundingBox();await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await p.mouse.down();await p.waitForTimeout(hold);await p.mouse.up();await p.waitForTimeout(500);
  console.log('botao PDF, segurando',hold,'ms -> downloads',await p.evaluate(()=>window.__n),'quem',await p.evaluate(()=>M.contagem[contData].lojas['1'].quem));
 }
 for(const hold of [0,120]){
  await prep(); await p.focus('#ctTodos'); await p.keyboard.type('kel');
  const bx=await p.locator('[data-ctp="7"]').boundingBox();await p.mouse.move(bx.x+10,bx.y+10);await p.mouse.down();await p.waitForTimeout(hold);await p.mouse.up();await p.waitForTimeout(300);await p.keyboard.type('12');await p.keyboard.press('Enter');
  console.log('celula loja 7, segurando',hold,await p.evaluate(()=>JSON.stringify(M.contagem[contData].lojas['7']||null)+' foco='+document.activeElement.outerHTML.slice(0,80)));
 }
 await prep(); await p.focus('#ctTodos'); await p.keyboard.type('kel'); await p.reload();await p.waitForTimeout(1500);
 console.log('F5 pendente ->',await p.evaluate(()=>JSON.stringify((M.contagem[contData]||{}).lojas)));
 await b.close();srv.close();
})();
