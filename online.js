// A letter URL is a capability. Only the URL fragment contains its key.
let mode='front',session=null,entry=null,cacheWorks=true;
const shelfName='butterfly.post.1',ttl=12*60*60*1000;
let ephemeral=[];
function shelf(){
 let box=ephemeral;
 try{const raw=JSON.parse(localStorage.getItem(shelfName)||'[]');if(Array.isArray(raw)&&cacheWorks)box=raw}catch{cacheWorks=false}
 const live=box.filter(e=>e&&typeof e.code==='string'&&e.date>Date.now()-ttl).slice(0,8);
 if(box.length!==live.length)persist(live);
 return live
}
function persist(items){
 ephemeral=items;
 try{localStorage.setItem(shelfName,JSON.stringify(items))}catch{cacheWorks=false}
}
function remember(rec){
 persist([rec,...shelf().filter(e=>e.code!==rec.code)].slice(0,8));updateInbox()
}
function updateInbox(){$('#inbox').hidden=!shelf().length||screenId==='write'}
function address(url){
 try{history.replaceState(null,'',url)}catch{}
}
function clean(){address(location.origin+location.pathname);document.title='信为美 · 见字如蝶'}
function setFront(){mode='front';entry=session=null;clean();$('#inbox').hidden=!shelf().length}
function newRound(wind,local){
 mode=wind?'wind':local?'local':'ask';entry=session=null;clean();$('#inbox').hidden=true;
}
function makeButton(label,cls,fn){
 let b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;return b
}
function showHelp(){
 popup('见字如蝶','<p>点「发起双人信」，画一笔，留一句回答。封好后复制邀请链接，单独发给对方。</p><p>对方打开链接，回答同一道题。你回到等信页，或用原来那部手机打开邀请链接，就能查收回信。</p><p>双方都写好后，各自点开火漆。笔迹会变成蝶翼上的金线。</p><small>两人共用一部手机或和风试写时，内容只留在当前页面。双手机模式的链接含有开信所需的信息，请勿发到群聊。</small>');
}
function explain(){
 popup('谁能读到信？','<p>链接里带着开信的钥匙。拿到邀请的人都能续写，拿到完整回信链接的人能读到两份回答。请只发给你想邀请的人。</p><p>开启自动回信时，第二人的回答和笔迹在手机上加密，经 ntfy.sh 中转。中转服务会接收网络地址和密文，通常暂存约 12 小时。你也可以关闭它，直接用微信传回信链接。</p><small>本机信箱保留最近 8 封，12 小时后不再显示，可随时清除。清除本机记录无法撤销已经发出的链接。</small>');
}
function mailbox(){
 const list=shelf();
 if(!list.length){notify('暂时没有信件。');updateInbox();return}
 popup('本机信箱','<small>近 12 小时的信件，仅在这个浏览器里显示。</small><div class="mailList"></div><button class="flat" id="clearMail">清除本机记录</button>','关闭');
 for(let item of list){
  const date=new Date(item.date),t=[date.getHours(),date.getMinutes()].map(v=>String(v).padStart(2,'0')).join(':');
  const b=makeButton('', 'stored',()=>{modal.close();resume(item.code,item.reply,item)});
  const label=document.createElement('span'),title=document.createElement('b');
  label.textContent=t+'  ·  '+(item.role==='ask'?(item.reply?'回信已到':'等回信'):'我写的回信');
  title.textContent=prompts[item.q]?.[0]||'半封信';
  b.append(label,title);$('.mailList').appendChild(b)
 }
 $('#clearMail').onclick=()=>{modal.close();popup('清除本机信箱？','<p>本机的信件入口会消失，已发送的链接仍可打开。请先保存想留下的蝶笺。</p>','清除',()=>{persist([]);front()})}
}
$('#inbox').onclick=mailbox;
function onlineWriting(){
 $('#inbox').hidden=true;
 const asking=mode==='ask',g=$('.guide');
 g.textContent=asking?'写好后发链接给对方。':'写好才能看到对方的答案。';
 $('.step').append(g);
 let line=document.createElement('div');line.className='delivery';
 const available=asking||session.left.auto;
 line.innerHTML=available?'<label><input id="auto" type="checkbox" checked>自动回信</label><button class="flat" id="privacy">加密中转说明</button>':'<span>写好后，复制链接发回给对方。</span><button class="flat" id="privacy">了解详情</button>';
 $('.writefoot').prepend(line);$('#privacy').onclick=explain;
 const control=$('#auto');
 if(control)control.onchange=()=>notify(control.checked?'回信将加密后自动传送。':'双方需要各发一次链接。')
}
function sideFrom(x){return createSide(x.ink,x.pts,x.answer,x.name)}
function broken(){
 front();popup('这封信没有带全','<p>请从微信里重新打开完整链接。若转发时丢了后半段，请对方回到等信页，点「复制邀请链接」再发一次。</p><button class="flat" id="recover">粘贴完整链接</button>');
 $('#recover').onclick=()=>{modal.close();pasteLink()}
}
function pasteLink(expected=''){
 popup('粘贴信件链接','<textarea id="paste" aria-label="完整链接" rows="4" placeholder="把微信里复制的完整链接粘贴在这里"></textarea>');
 $('#ok').textContent='打开信件';
 $('#ok').onclick=()=>{
  const parsed=Courier.parse($('#paste').value);
  if(!parsed||expected&&(!parsed.reply||parsed.code!==expected)){
   $('#paste').value='';$('#paste').placeholder=expected?'这不是本封信的回信链接，请核对。':'链接不完整，请重新粘贴。';return
  }
  modal.close();resume(parsed.code,parsed.reply)
 }
}
function copyLink(url,label,done){
 function success(){notify(label+'已复制，去微信粘贴发送。');if(done)done()}
 function backup(){
  const el=document.createElement('textarea');el.value=url;el.readOnly=true;
  el.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;font-size:16px';
  document.body.append(el);el.focus();el.select();el.setSelectionRange(0,url.length);
  let ok=false;try{ok=document.execCommand('copy')}catch{}
  el.remove();
  if(ok){success();return}
  popup('长按复制'+label,'<p>全选下方链接，复制后粘贴到微信。</p><textarea id="manual" aria-label="待复制链接" readonly rows="5"></textarea>','已复制');
  $('#manual').value=url;$('#manual').onfocus=e=>e.target.select();$('#manual').select()
 }
 if(navigator.clipboard?.writeText){try{navigator.clipboard.writeText(url).then(success,backup)}catch{backup()}}else backup()
}
function offerReply(cls='flat'){
 const v=Courier.url(entry.code,entry.reply);
 const b=makeButton('复制回信链接',cls,()=>copyLink(v,'回信链接'));b.dataset.url=v;b.id='copyReply';return b
}
function decorateMail(pass,remote){
 updateInbox();
 if(mode==='reply'&&pass&&remote){
  document.title='你有半封信 · 见字如蝶';
  $('.interlude h2').textContent='有人给你留了半封信';
  $('.interlude p').textContent='画一笔，答同一道题，就能看到对方写的那句话。';
  const b=makeButton('我是发起人，去收信','ghost',()=>{
   mode='ask';entry={code:session.code,role:'ask',q:question,date:Date.now()};remember(entry);waiting();
  });$('.interlude').append(b)
 }else if(mode==='reply'&&!pass){
  document.title='回信已封好 · 见字如蝶';
  const a=$('.interlude'),p=a.querySelector('p');
  if(entry.sent){
   p.textContent='已提交加密回信。对方没收到时，可以复制回信链接。';
   a.append(offerReply('ghost'))
  }else{
   a.classList.add('manualSend');
   a.querySelector('h2').textContent='回信还差最后一步';
   p.textContent=(entry.failed?'自动回信没发出去。':'')+'复制回信链接发到微信，对方就能看到同一只蝶。';
   a.insertBefore(offerReply('solid'),$('#openIt'));$('#openIt').className='ghost';$('#openIt').textContent='我先拆开看看'
  }
 }else if(mode==='ask'&&!pass){
  document.title='回信到了 · 见字如蝶'
 }
}
function showRelayOption(){
 updateInbox();
 if(mode==='reply'&&entry?.reply)$('#alt').replaceWith(offerReply('ghost'));
}
function waiting(){
 const current=session,rec=entry,url=Courier.url(current.code),canSend=current.left.auto;
 address(url);document.title='等你的另一半 · 见字如蝶';
 mount('wait','<section class="interlude waiting enter"><div class="envwrap"><div class="envelope"><span class="inside"></span><span class="insert">见字如蝶</span><span class="flap"></span><span class="pocket"></span><span class="wax"><svg viewBox="0 0 48 48"><use href="#mark"/></svg></span></div></div><h2>半封信，等另一半</h2><p>复制邀请链接，粘贴到微信发给对方。<br>发完回到这里，或稍后从信箱查收。</p><button class="solid" id="copyInvite">'+icon('mail')+'复制邀请链接</button><div id="waitStatus" role="status"></div><div class="waitRow"></div><small class="privacyNote">仅发给对方。拿到链接的人都能续写。</small></section>');
 const key=token,btn=$('#copyInvite'),status=$('#waitStatus'),row=$('.waitRow');
 updateInbox();
 btn.dataset.url=url;
 btn.onclick=()=>copyLink(url,'邀请链接',()=>{btn.innerHTML=icon('mail')+'再次复制邀请链接'});
 const fallback=makeButton('粘贴回信链接','flat',()=>pasteLink(current.code));
 if(!cacheWorks) $('.waiting p').innerHTML='请保留这个页面，或从聊天里重开链接，<br>选择「我是发起人，去收信」。';
 if(!canSend){status.textContent='请让对方把回信链接发到微信。';row.append(fallback);return}
 function delivery(value,right){
  if(key!==token||rec.reply)return;
  if(modal.open)modal.close();
  rec.reply=value;pair[1]=sideFrom(right);remember(rec);
  address(Courier.url(rec.code,rec.reply));Snd.play('read');envelope(false)
 }
 function state(id){
  if(key!==token)return;
  status.textContent=id==='waiting'?'正在等回信 · 保持这页打开即可自动查收':'暂时连不上信箱，请对方发回信链接。';
  status.classList.toggle('offline',id!=='waiting')
 }
 status.textContent='正在连接信箱…';
 const receiver=Courier.listen(current,delivery,state);
 const refresh=makeButton('查收回信','flat',()=>{
  receiver.manual();refresh.disabled=true;notify('正在查收…');setTimeout(()=>refresh.disabled=false,3800)
 });
 row.append(refresh,fallback);teardown=receiver.stop
}
async function sealOnline(who,button){
 const key=token,prev=button.innerHTML,auto=!!$('#auto')?.checked;
 button.disabled=true;button.textContent=who===1&&auto?'正在寄回…':'正在封信…';
 try{
  if(!crypto.subtle)throw Error('crypto');
  const userSide=pair[who];
  if(!who){
   const created=await Courier.invite(userSide,question,pattern,auto);
   if(key!==token)return;
   session=created;pair=[sideFrom(created.left)];
   entry={code:session.code,q:question,date:Date.now(),role:mode};remember(entry);waiting()
  }else{
   const current=session,reply=await current.returnLetter(userSide),r=await current.unlock(reply);
   if(key!==token)return;
   pair[1]=sideFrom(r);
   const rec={code:current.code,q:question,role:'reply',date:Date.now(),reply,sent:false,failed:auto};
   entry=rec;remember(rec);
   address(Courier.url(current.code,reply));
   if(auto)try{await Courier.send(current,reply);rec.sent=true;rec.failed=false;remember(rec)}catch{}
   if(key!==token)return;
   envelope(false)
  }
 }catch{
  if(key!==token)return;
  button.innerHTML=prev;button.disabled=false;
  popup('暂时无法封信','<p>请在新版微信或手机浏览器中打开 HTTPS 链接后重试。你也可以两个人共用一部手机玩。</p>')
 }
}
async function resume(code,reply='',saved=null){
 const key=token;
 try{
  const obj=await Courier.open(code);
  if(key!==token)return;
  const record=saved||shelf().find(item=>item.code===code);
  const value=reply||record?.reply;
  const r=value?await obj.unlock(value):null;
  if(key!==token)return;
  session=obj;question=lastQuestion=obj.left.q;pattern=obj.left.shape;
  solo=false;mode=record?.role||(r?'ask':'reply');asGuest=mode==='reply';
  entry=record||{role:mode,code,q:question,date:Date.now()};
  pair=[sideFrom(obj.left)];
  if(r){
   pair.push(sideFrom(r));entry.reply=value;remember(entry);address(Courier.url(code,value));envelope(false)
  }else if(mode==='ask')waiting();
  else{address(Courier.url(code));envelope(true,true)}
 }catch{if(key===token)broken()}
}
function zoomPrint(src){
 const layer=document.createElement('div');layer.className='photoLayer';
 const img=new Image();img.src=src;img.alt='长按图片保存蝶笺';
 layer.append(img,makeButton('返回','solid',()=>layer.remove()));
 modal.append(layer);modal.addEventListener('close',()=>layer.remove(),{once:true})
}
function launch(){
 if(modal.open)modal.close();
 const part=Courier.parse(location.hash);
 if(part){resume(part.code,part.reply);return}
 if(location.hash||new URLSearchParams(location.search).has('letter')){broken();return}
 front()
}
window.addEventListener('hashchange',launch);
launch();
