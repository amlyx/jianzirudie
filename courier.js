// Compact, versioned letters. No account, repository token or shared mailbox key.
const Courier=(()=>{
 const text=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
 const nonce=()=>crypto.getRandomValues(new Uint8Array(12));
 const ascii=buf=>btoa(String.fromCharCode(...buf)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
 function bytes(s){
  if(!/^[\w-]{12,850}$/.test(s))throw Error('format');
  return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
 }
 // Keep endpoints and bends before quantizing. Both phones render the decoded copy.
 function simplify(ps){
  const compact=ps.map(([x,y])=>[Math.round(x*255),Math.round(y*255)]);
  while(compact.length>2){
   let d=Infinity,k;
   for(let i=1;i<compact.length-1;i++){
    let [x,y]=compact[i],[a,b]=compact[i-1],[m,n]=compact[i+1],u=m-a,v=n-b;
    let z=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
    let e=(x-a-u*z)**2+(y-b-v*z)**2;
    if(e<d){d=e;k=i}
   }
   if(d>2.8&&compact.length<=46)break;
   compact.splice(k,1)
  }
  return compact.flat()
 }
 function pack(side,q,shape,auto){
  let ps=simplify(side.points),a=text.encode(side.answer),n=text.encode(side.name);
  return Uint8Array.from([q,shape,auto?1:0,side.ink,ps.length,n.length,...ps,...n,...a])
 }
 function unpack(d){
  const [q,shape,auto,ink,len,n]=d;
  if(d.length<10||q>=prompts.length||shape>3||auto>1||ink>7||len<4||len%2||len>92||n>32||d.length<=6+len+n)throw Error('invalid');
  const pts=[];
  for(let i=6;i<6+len;i+=2)pts.push([d[i]/255,d[i+1]/255]);
  const name=decoder.decode(d.slice(6+len,6+len+n)),answer=decoder.decode(d.slice(6+len+n));
  if(!name.trim()||name.length>8||!answer.trim()||answer.length>32||/[\u0000-\u001f\u007f]/.test(name+answer))throw Error('invalid');
  return {q,shape,auto:!!auto,ink,pts,answer,name}
 }
 async function derive(secret,kind){
  return new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array([...text.encode('butterfly/1/'+kind),...secret])))
 }
 async function cipher(secret,purpose){
  return crypto.subtle.importKey('raw',await derive(secret,purpose),'AES-GCM',false,['encrypt','decrypt'])
 }
 async function seal(secret,kind,payload){
  let iv=nonce(),key=await cipher(secret,kind);
  let c=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,payload);
  return new Uint8Array([...iv,...new Uint8Array(c)])
 }
 async function read(secret,kind,box){
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.slice(0,12)},await cipher(secret,kind),box.slice(12));
  return unpack(new Uint8Array(data))
 }
 async function invite(side,q,shape,auto){
  const secret=crypto.getRandomValues(new Uint8Array(16)),raw=await seal(secret,'left',pack(side,q,shape,auto));
  return open(ascii(new Uint8Array([...secret,...raw])))
 }
 async function open(code){
  const buf=bytes(code),secret=buf.slice(0,16),left=await read(secret,'left',buf.slice(16)),
   channel='https://ntfy.sh/jzd_'+ascii((await derive(secret,'topic')).slice(0,21));
  async function returnLetter(side){return ascii(await seal(secret,'right',pack(side,left.q,left.shape,left.auto)))}
  async function unlock(value){
   const right=await read(secret,'right',bytes(value));
   if(right.q!==left.q||right.shape!==left.shape||right.auto!==left.auto)throw Error('wrong letter');
   return right
  }
  return {code,left,channel,returnLetter,unlock}
 }
 function url(code,reply=''){return location.origin+location.pathname+'?letter=1#b1'+code+(reply?'.'+reply:'')}
 function parse(s){
  const m=String(s).match(/#b1([A-Za-z0-9_-]{72,520})(?:\.([A-Za-z0-9_-]{50,520}))?(?![A-Za-z0-9_.-])/);
  return m&&{code:m[1],reply:m[2]||''}
 }
 async function request(url,params={},delay=6500){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),delay);
  try{
   const res=await fetch(url,{...params,referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:ctrl.signal});
   if(!res.ok)throw Error('delivery');
   return await res.text()
  }finally{clearTimeout(timer)}
 }
 async function send(room,reply){
  const result=JSON.parse(await request(room.channel,{method:'POST',body:reply},5200));
  if(result.event!=='message'||result.message!==reply)throw Error('delivery')
 }
 // A visible waiting page uses SSE. Refresh checks also cover WeChat freezing a background webview.
 function listen(room,receive,status){
  let stopped=false,running=false,checked=false,stream,failures=0,retry=0,reading=false;
  const close=()=>{if(stream){stream.close();stream=null}clearTimeout(retry)};
  async function consider(value){
   if(stopped||!value||typeof value!=='string'||value.length>520)return false;
   let letter;
   try{letter=await room.unlock(value)}catch{return false}
   if(stopped)return true;
   receive(value,letter);return true
  }
  async function poll(){
   if(stopped||running||document.hidden)return;
   running=true;
   try{
    const body=await request(room.channel+'/json?poll=1&since=all&t='+Date.now());
    if(stopped)return;
    const lines=body.split('\n');
    for(let line of lines.slice(-50)){if(!line)continue;let event=JSON.parse(line);if(event.event==='message'&&await consider(event.message))return}
    checked=true;failures=0;status('waiting');
   }catch{if(!stopped){failures++;status('offline')}}
   finally{running=false}
  }
  function connect(){
   if(stopped||document.hidden)return;
   close();
   poll();
   if(typeof EventSource!=='undefined'){
    try{
     stream=new EventSource(room.channel+'/sse?since=all');
     stream.onmessage=async e=>{if(reading||stopped)return;reading=true;try{await consider(JSON.parse(e.data).message)}catch{}finally{reading=false}};
     stream.onerror=()=>{close();if(!checked)status('offline');retry=setTimeout(connect,Math.min(90000,(failures+1)*15000))};
    }catch{}
   }
  }
  function visibility(){if(document.hidden)close();else connect()}
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pageshow',connect);window.addEventListener('online',connect);
  const beat=setInterval(()=>{if(!stream||stream.readyState!==1)poll()},25000);
  const manual=()=>{if(!running)poll()};
  function stop(){stopped=true;close();clearInterval(beat);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pageshow',connect);window.removeEventListener('online',connect)}
  connect();
  return {stop,manual}
 }
 return {invite,open,url,parse,send,listen}
})();
