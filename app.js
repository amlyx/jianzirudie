const main=$('#main'),modal=$('#modal'),$body=document.body;
const specimenHTML='<div class="framed"><canvas aria-hidden="true" class="flightcanvas"></canvas><button aria-label="让蝴蝶飞一圈" title="轻点放飞" class="hit"></button></div>';
let screenId='front',page=0,solo=false,asGuest=false,pair=[],timer,question=0,pattern=0,token=0,teardown=()=>{};
function mount(key,html){
 stopScene();teardown();teardown=()=>{};token++;screenId=key;$body.dataset.screen=key;
 main.innerHTML=html;
 window.scrollTo(0,0);
}
const exhibits=[
 ['潮汐与晚霞',0,1,0,40,65],
 ['暮山入月',2,7,1,187,276],
 ['橘子花开',5,3,2,273,359],
 ['玫瑰星云',6,4,3,273,636],
 ['海上日出',3,5,0,32,21]
];
function front(){
 pair=[];setFront();mount('front','<section class="front enter"><div class="intro"><div class="kicker" lang="en">Letters on Wings</div><h1>见字如<em>蝶</em></h1><p class="copy">一人画一笔，各藏一句话。<br>拆开信，看看你们会长出怎样的翅膀。</p><div class="actions"><button class="solid" id="duo">'+icon("mail")+'发起双人信'+icon("arrow")+'</button><button class="outline" id="solo">'+icon("wind")+'先和风试试</button></div></div><div class="specimen">'+specimenHTML+'<div class="reel"><button class="prev circle" aria-label="上一只">'+icon('arrow')+'</button><div aria-live="polite"></div><button class="next circle" aria-label="下一只">'+icon('arrow')+'</button></div></div><p class="frontnote"><button id="local">共用一部手机玩</button></p></section>');
 $('.specimen').prepend(post());
 function show(add=0){
 page=(page+exhibits.length+add)%exhibits.length;
 let [name,a,b,shape,s,t]=exhibits[page];
 let art=compose([{ink:a,seed:s,shape},{ink:b,seed:t,shape}],1.85);
 $('.reel div').innerHTML='<i>Fig. 0'+(page+1)+'</i><span></span><b>'+name+'</b>';
 $('.hit').onclick=exhibit($('.framed'),art,'front',s)
 }
 $('.prev').onclick=()=>{Snd.play('ink',page);show(-1)};$('.next').onclick=()=>{Snd.play('ink',page);show(1)};
 show();
 $('#local').onclick=()=>start(false,true);$('#duo').onclick=()=>start(false);$('#solo').onclick=()=>start(true)
}
const prompts=[
 ['月亮上有间空铺子，你想开什么店？','失眠面馆','二手地球仪店','深夜理发店','补月亮的小摊，每月忙半个月。'],
 ['如果我们缩成两粒米，今晚睡哪儿？','橘子瓣中间','猫肚皮上','一件连帽衫里','睡海螺里，翻个身就是涨潮。'],
 ['我们俩合伙摆摊，卖什么最容易亏？','一元自助火锅','按粒卖的大米','去年的雪','现捞的倒影，打包请自带一条河。'],
 ['如果我们走散了，你会在哪儿等我？','路口第一盏灯下','老地方','最后一班车上','我会把整条街的风铃都摇响。'],
 ['哪件小事最像在说“我想你了”？','多点了一份菜','突然发来一首歌','把晚霞拍给你','路过你家，把窗帘往里推了推。'],
 ['我们要是变老了，还想一起干什么？','偷吃冰激凌','把年轻时的牛吹完','看海看睡着','吹乱彼此仅剩的三根头发。'],
 ['要一起逃走一天，你想往哪边跑？','闻得到海的方向','昨天去过的街','太阳落下去的地方','你先挑一边，我给你当顺风。'],
 ['如果给今天留一张照片，拍什么？','对面的人','路边的一只猫','我的空盘子','我想拍你笑得往后仰的那一下。'],
 ['我们用什么暗号，才能一眼认出彼此？','假装打个喷嚏','手上画颗小星星','朝天挥两下手','你抬抬手，我让整片树叶朝你挥手。'],
 ['能装一个撤回键，你想装在哪儿？','剪短的刘海','嘴快说的那句','最后一勺辣椒','蒲公英。刚才那口气有点大。'],
 ['有趟火车只为你停一次，想在哪下？','小时候的巷口','明天的海边','初雪前一分钟','有人喊“把窗关上”的那一站。'],
 ['给突然的沉默配个音效，你选什么？','小狗打嗝','电饭煲叮一声','热烈的掌声','一片树叶慢慢地鼓了两下掌。'],
 ['趁没人注意，我们去干件什么小坏事？','给雕像戴帽子','偷吃蛋糕裙边','假装头一次见面','把满街的伞都吹成高脚杯。'],
 ['靠一项怪本事吃饭，你打算靠什么？','听脚步认人','徒手拍蚊子','一眼挑出甜西瓜','教晾衣架上的衬衫跳舞。'],
 ['我们去偷一小片夏天，你想带走什么？','一口冰西瓜','凉席上的印子','最后一声蝉鸣','有人把我调到三档的那个下午。'],
 ['世界突然安静了，你想先听见什么？','雨落在伞上','有人喊我的名字','刚出锅的爆米花','山谷把你刚才的话又说了一遍。'],
 ['要是明天不用赶时间，第一件事做什么？','睡到猫叫醒我','吃两顿早餐','跟一朵云走','慢慢吹一只纸船，直到看不见岸。'],
 ['如果这只蝴蝶认路，你想让它去哪儿？','我放假的地方','某个人的窗台','五岁那年夏天','替我数数，刚才吹散的云还差几块。']
];
const randomInt=n=>Math.floor(Math.random()*n);
const answerText=(str)=>str.replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
let qbag=[],lastQuestion=-1;
function nextQ(){
 if(!qbag.length){qbag=prompts.map((_,i)=>i);for(let i=qbag.length-1;i;i--){let j=randomInt(i+1);[qbag[i],qbag[j]]=[qbag[j],qbag[i]]}
 if(lastQuestion<0){const i=qbag.indexOf(randomInt(4));[qbag[0],qbag[i]]=[qbag[i],qbag[0]]}
 if(qbag[0]===lastQuestion)qbag.push(qbag.shift())}
 lastQuestion=qbag.shift();return lastQuestion
}
function notify(s){clearTimeout(timer);let el=$('#toast');el.textContent=s;el.classList.add('seen');timer=setTimeout(()=>el.classList.remove('seen'),2100)}
function popup(title,copy,btn='知道了',action=null){
 modal.innerHTML='<button class="x circle" aria-label="关闭">'+icon('close')+'</button><h2>'+title+'</h2>'+copy+'<div class="actions">'+(action?'<button class="flat" id="cancel">留在这里</button>':'')+'<button id="ok" class="solid">'+btn+'</button></div>';
 modal.querySelector('.x').onclick=()=>modal.close();
 if(action)$('#cancel').onclick=()=>modal.close();
 $('#ok').onclick=()=>{modal.close();if(action)action()};modal.showModal()
}
document.addEventListener('pointerdown',()=>Snd.unlock(),true);
document.addEventListener('keydown',()=>Snd.unlock(),true);
$('#sound').onclick=()=>{const on=Snd.toggle();$('#sound').setAttribute('aria-pressed',String(on));$('#soundtext').textContent=on?'声音开':'声音关';if(on)Snd.play('ink')};
$('#help').onclick=()=>showHelp();
$('#home').onclick=()=>{
 if(screenId==='front')return;
 if(screenId==='write'){popup('回到首页吗？','<p>还没封好的笔迹和回答会丢失。</p>','回到首页',front);return}
 front()
};
modal.addEventListener('click',e=>{let r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()});
function start(wind,local=false){
 newRound(wind,local);
 Snd.play('start');pair=[];solo=wind;asGuest=false;question=nextQ();pattern=randomInt(4);write(0)
}
function penstroke(ctx,pts,ink,w,h,sw=1,glint=true){
 if(!pts.length)return;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 let c=inks[ink],rnd=rand(51),points=pts.map(v=>[w*v[0],h*v[1]]),
 f=grad(ctx.createLinearGradient(.1*w,h,.85*w,0),[c[0],c[1],c[4],c[3]]);
 if(points.length<2)ellipse(ctx,...points[0],3*sw,3*sw,c[1]);
 for(let i=1;i<points.length;i++){
 let a=points[i-1],b=points[i],t=i/points.length;
 let r=sw*(1.9+Math.pow(Math.sin(t*PI),.67)*(4.9+1.82*Math.cos(t*4*PI))+.58*rnd());
 line(ctx,[a,b],f,r);
 line(ctx,[[a[0],a[1]-r*.28],[b[0],b[1]-r*.28]],'#fffbde84',.6*sw);
 if(glint&&rnd()>.3){let x=b[0]+(rnd()-.5)*19,y=b[1]+(rnd()-.5)*25;ellipse(ctx,x,y,rnd()*1.45,.4+rnd()*1.1,rnd()>.4?c[1]+'81':'#b28647bf')}
 }
 if(points.length>1&&glint){let [x,y]=points.at(-1);shine(ctx,x,y,10,.95)}
 ctx.restore()
}
function soften(pts){
 let prev=pts.length>380?Array.from({length:380},(_,i)=>pts[Math.round(i*(pts.length-1)/379)]):pts.slice();
 if(prev.length<3)return prev;
 for(let j=0;j<2;j++){
 let p=prev;prev=p.map(([x,y],i)=>i===0||i===p.length-1?[x,y]:[(p[i-1][0]+2*x+p[i+1][0])/4,(p[i-1][1]+2*y+p[i+1][1])/4])
 }return prev
}
function example(seed){
 let rnd=rand(seed),turns=rnd()*3.2+1,a=rnd()*PI,b=rnd()*PI;
 return Array.from({length:140},(_,i)=>{let t=i/139,r=Math.sin(PI*t);
  return [.13+.74*t+.16*r*Math.sin(TAU*t*turns+a),.5+.23*Math.sin(TAU*t*turns+b)+.105*Math.cos(PI*2*t)]})
}
function createSide(ink,points,answer,name){
 let seed=hash(ink+JSON.stringify(points)+answer+name);
 let len=points.slice(1).reduce((d,[x,y],i)=>d+Math.hypot(x-points[i][0],y-points[i][1]),0);
 let wild=clamp((len-.3)/3),shape=pattern;
 return {ink,points,answer,name,shape,seed,wild};
}
function write(who){
 let chosen=null,points=[],drag=false,movement=0,oldPoints=[],active=null,startT=0;
 const idx=who?'02':'01',which=who?'右':'左';
 const cta=mode==='ask'?'生成邀请链接':mode==='reply'?'封好回信':solo?'寄给风':who?(asGuest?'封好，准备拆信':'封好，一起拆信'):'封好，交给对方';
 mount('write','<section class="writer enter"><div class="step"><span>'+idx+'</span>'+(solo?'写给风的一封信':'第'+(who?'二':'一')+'位写信人')+'<i></i>'+which+'翼</div><article class="sheet"><div class="drawing"><div class="prompthead"><h2>选一种墨，画一笔</h2><span class="inkname">随心选色</span></div><div class="palette" aria-label="选择墨色">'+inks.map((p,i)=>'<button aria-label="'+p[7]+'" aria-pressed="false" data-ink="'+i+'" title="'+p[7]+'" style="--tone:'+p[1]+';--shadow:'+p[0]+';--hi:'+p[2]+'"><i></i></button>').join('')+'</div><div class="pad"><canvas tabindex="0" aria-label="按住拖动画一笔，或按回车自动落笔" id="drawing"></canvas><span id="placeholder">'+icon('pencil')+'按住这里，随手画一笔</span></div><div class="padfoot"><button class="flat" id="example">'+icon('spark')+'试试随机一笔</button><button class="flat" id="erase" disabled>'+icon('redo')+'重画</button></div></div><div class="words"><div class="prompthead"><span class="label">'+icon('mail')+'偷偷答一句</span>'+(!who?'<button class="flat" id="swap">'+icon('redo')+'换道题</button>':'')+'</div><h2 class="prompt"></h2><div class="field"><input maxlength="32" id="answer" aria-label="你的回答" autocomplete="off" placeholder="写下答案，或从下面挑一句"><span id="count">0 / 32</span></div><div class="hints"></div><div class="sign"><label for="nickname">落款</label><input id="nickname" aria-label="落款，选填" maxlength="8" placeholder="昵称（选填）" autocomplete="off"></div></div></article><div class="writefoot"><span class="guide">'+(solo?'你写左翼，风会悄悄补上另一半。':'嘘，请另一位先转过身去。')+'</span><button class="solid" id="seal">'+cta+icon('arrow')+'</button></div></section>');
 if(mode==='ask'||mode==='reply')onlineWriting();
 else if(!solo){const g=$('.guide');g.textContent=asGuest?'写好就能读到对方的信。':'嘘，请另一位先转过身去。';$('.step').append(g)}
 const cv=$('#drawing'),holder=$('#placeholder'),a=$('#answer'),name=$('#nickname'),seal=$('#seal'),erase=$('#erase'),pal=[...document.querySelectorAll('.palette button')];
 function loadQuestion(){
  const q=prompts[question];$('.prompt').replaceChildren(...q[0].match(/[^，]+，?/g).map(part=>{let span=document.createElement('span');span.textContent=part;return span}));$('.hints').innerHTML='';
  for(let s of q.slice(1,4)){let b=document.createElement('button');b.textContent=s;b.onclick=()=>{Snd.play('ink',q.indexOf(s));a.value=s;sync()};$('.hints').append(b)}
  a.value='';sync()
 }
 function sync(){let v=a.value.trim();
 $('#count').textContent=a.value.length+' / 32';
 document.querySelectorAll('.hints button').forEach(b=>b.classList.toggle('picked',v===b.textContent));
 }
 a.oninput=sync;
 loadQuestion();
 if(!who)$('#swap').onclick=()=>{const change=()=>{question=nextQ();loadQuestion();Snd.play('undo')};if(a.value.trim())popup('再抽一道题？','<p>换题后会清空刚写的回答，笔迹和落款都会保留。</p>','换题',change);else change()};
 function draw(){
  let w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  let k=Math.min(3,Math.max(2,devicePixelRatio||1)),c=ctxFor(cv);
  if(cv.width!==Math.round(w*k)||cv.height!==Math.round(h*k)){cv.width=Math.round(w*k);cv.height=Math.round(h*k)}
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h);
  holder.hidden=points.length>0;erase.disabled=points.length===0;cv.classList.toggle('locked',!!points.length&&!drag);
  if(points.length)penstroke(c,soften(points),chosen??0,w,h);
 }
 let ro=new ResizeObserver(draw);ro.observe(cv);
 teardown=()=>{ro.disconnect();Snd.stopDraw()};
 function choose(i,sound=true){
 chosen=i;pal.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('.inkname').style.color=inks[i][0];$('.inkname').textContent=inks[i][7];if(sound)Snd.play('ink',i);draw()
 }
 pal.forEach((b,i)=>b.onclick=()=>choose(i));
 function point(e){
 const r=cv.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width,.018,.982),clamp((e.clientY-r.top)/r.height,.035,.965)]
 }
 cv.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  if(points.length){notify('想换一笔，点「重画」。');return}
  if(chosen===null)choose(randomInt(8));
  e.preventDefault();cv.setPointerCapture(e.pointerId);
  active=e.pointerId;oldPoints=points;drag=true;points=[point(e)];movement=0;startT=performance.now();draw()
 };
 function move(e){
  if(!drag||e.pointerId!==active)return;
  let q=point(e),p=points.at(-1);let len=Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(len<.003)return;movement+=len;points.push(q);
  const t=performance.now();Snd.draw(...q,clamp(210*len/(Math.max(7,t-startT))));startT=t;draw()
 }
 cv.onpointermove=move;
 function finish(e){
  if(!drag||active!==e.pointerId)return;
  if(e.type==='pointerup')move(e);Snd.stopDraw();drag=false;active=null;
  if(movement<.04){points=oldPoints;notify('按住拖动，画出一条线。')}
  else {points=soften(points);Snd.play('ink',chosen+2)}
  draw()
 }
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=finish;
 erase.onclick=()=>{Snd.play('undo');points=[];draw()};
 $('#example').onclick=()=>{if(chosen===null)choose(randomInt(8),false);points=example(randomInt(50000));Snd.play('ink',chosen);draw()};
 cv.onkeydown=e=>{if(!points.length&&(e.key==='Enter'||e.key===' ')){e.preventDefault();$('#example').click()}};
 seal.onclick=()=>{
 if(drag||seal.disabled)return;
 if(!points.length){notify('先画一笔，也可以点「随机一笔」。');cv.focus();return}
 if(!a.value.trim()){notify('留一句话，把它藏进翅膀里。');a.focus();return}
 pair[who]=createSide(chosen,points.slice(),a.value.trim(),name.value.trim()||(solo?'我':which+'翼'));
 if(solo)pair[1]=createSide((chosen+pick([1,2,3,5,6,7],randomInt(6)))%8,example(randomInt(99000)),prompts[question][4],'风');
 Snd.play('fold');
 if(mode==='ask'||mode==='reply'){sealOnline(who,seal);return}
 envelope(!who&&!solo)
 }
}
function envelope(pass,remote=false){
 let title=remote?'有人给你留了半封信':pass?'换你写了':solo?'风回信了':'凑近一点，一起拆信';
 let sub=remote?'画一笔，答同一道题，就能读到对方的信。':pass?'左翼已经封好。请把屏幕交给第二位写信人。':'轻点火漆，让两封信变成一只蝶。';
 if(mode==='reply'&&!pass){title='你们的信写好了';sub='轻点火漆，看看对方写了什么。'}
 if(mode==='ask'&&!pass){title='回信到了';sub='轻点火漆，看看你们的蝴蝶。'}
 let verb=pass?'我来写另一半':'拆开这封信';
 mount('seal','<section class="interlude enter"><div class="envwrap"><button class="envelope" aria-label="'+verb+'"><span class="inside"></span><span class="insert">见字如蝶</span><span class="flap"></span><span class="pocket"></span><span class="wax"><svg viewBox="0 0 48 48"><use href="#mark"/></svg></span></button></div><h2>'+title+'</h2><p>'+sub+'</p><button class="solid" id="openIt">'+(pass?icon('pencil'):icon('open'))+verb+icon('arrow')+'</button></section>');
 decorateMail(pass,remote);
 let busy=false;
 let next=()=>{if(busy)return;busy=true;const key=token;
 Snd.play('unfold');$('.envelope').classList.add('unsealed');$('.interlude').classList.add('opening');
 setTimeout(()=>{if(token!==key)return;pass?write(1):reveal()},reduce.matches?40:850)};
 $('.envelope').onclick=$('#openIt').onclick=next
}
const starts=[['海盐','青潮','湖光','听海'],['晚霞','朱砂','落日','焰火'],['深蓝','星夜','靛蓝','夜航'],['松风','远山','雨林','青苔'],['蔷薇','粉雪','红莓','桃花'],['蜜糖','暖阳','橘子','鎏金'],['紫雾','暮色','藤花','紫烟'],['白露','银霜','云端','初雪']];
const ends=[['逐浪','入海','听潮'],['流火','燃灯','映霞'],['摘星','入夜','拾星'],['穿林','寻春','栖枝'],['衔花','吻春','寄香'],['追光','拾穗','沐阳'],['织梦','入梦','听雨'],['踏雪','乘云','捧月']];
function resultInfo(){
 let [a,b]=pair,n=hash(a.seed+'-'+b.seed+'-'+pattern+'-'+question),title=pick(starts[a.ink],n)+pick(ends[b.ink],n>>>4)+'蝶';
 let serial=n.toString(16).toUpperCase().padStart(8,'0').slice(-6);
 let msg=a.answer===b.answer?'你们居然写下了同一句话！':a.ink===b.ink?'你们都选了'+inks[a.ink][7]+'。':'';
 return {title,serial,n,msg}
}
function reveal(){
 const info=resultInfo(),{title,serial,n,msg}=info,art=compose(pair,2.35);
 function slip(i){let s=pair[i];return '<div class="slip slip'+i+'"><div class="sender"><b>'+answerText(s.name)+'</b><span>'+inks[s.ink][7]+'</span></div><p>'+answerText(s.answer)+'</p><canvas id="line'+i+'" aria-hidden="true" width="360" height="136"></canvas></div>'}
 mount('reveal','<section class="result"><div class="caption"><div class="collect">Nº '+serial+'</div><h1>'+title+'</h1><p>'+prompts[question][0]+'</p></div><div class="stage">'+slip(0)+specimenHTML+slip(1)+'</div><div class="tail"><div class="comment">'+(msg?'<b>'+msg+'</b>':'')+'<button class="flat" id="release">'+icon('fly')+'放飞一圈</button></div><div class="endact"><button class="outline" id="download">'+icon('save')+'保存蝶笺</button><button class="solid" id="again">'+(solo?'找个人一起写':'再写一封')+icon('arrow')+'</button></div><button id="alt" class="ghost">'+(solo?'再和风写一封':'和风试试')+'</button></div></section>');
 Snd.play('reveal',n);
 pair.forEach((s,i)=>{
 const c=ctxFor($('#line'+i));c.translate(10,5);penstroke(c,s.points,s.ink,340,126,1.25,false)
 });
 if(!reduce.matches){
  const controls=$('.tail');controls.inert=true;
  const enable=()=>{controls.inert=false};
  controls.addEventListener('animationend',enable,{once:true});setTimeout(enable,2850)
 }
 let fly=exhibit($('.framed'),art,'reveal',n);
 $('.hit').onclick=$('#release').onclick=fly;
 $('#again').onclick=()=>start(false);$('#alt').onclick=()=>start(true);showRelayOption();
 $('#download').onclick=()=>showPostcard(info,art);
}
function postcard(info,art,include){
 const W=1600,H=2048,cv=makeCanvas(W,H),c=ctxFor(cv);
 c.fillStyle=grad(c.createRadialGradient(780,900,260,780,900,1620),['#fffdf6','#fbf6e9','#eee0c0']);c.fillRect(0,0,W,H);
 c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.68;c.scale(1.25,1.25);c.fillStyle=c.createPattern(texture,'repeat');c.fillRect(0,0,W,H);c.restore();
 botany(c,W,H);
 const ink='#222723',red='#b13f2e',gold='#90754c',rule='#ae965e90';
 function words(str,x,y,size,col=ink,font=SERIF,weight='bold',align='center',space=0){
 c.fillStyle=col;c.font=weight+' '+size+'px '+font;c.textBaseline='middle';c.textAlign=align;if('letterSpacing' in c)c.letterSpacing=space+'px';
 c.fillText(str,x,y)
 }
 c.strokeStyle=rule;c.lineWidth=2;c.strokeRect(51,51,W-102,H-102);c.lineWidth=1;c.strokeRect(62,62,W-124,H-124);
 for(let x of [56,1544])for(let y of [56,H-56])shine(c,x,y,19,1);
 words('信 为 美',128,147,43,red,SERIF,'bold','left');
 words('Letters on Wings',800,151,42,gold,LATIN,'italic');
 words('Nº  '+info.serial,1473,150,38,gold,LATIN,'normal','right',2);
 line(c,[[125,213],[1475,213]],rule,1.5);
 words(info.title,805,327,94,ink,SERIF,'bold','center',13);
 let rng=rand(info.n);
 for(let i=0;i<130;i++){let x=131+1338*rng(),y=455+rng()*966; if(i%5===0)shine(c,x,y,2+9*rng(),.72);else ellipse(c,x,y,2,2,gold+'a1')}
 c.save();c.globalAlpha=.17;c.filter='blur(21px) brightness(.2)';drawSpec(c,art,807,965,1.54,0);c.restore();
 drawSpec(c,art,800,936,1.555,0);
 if(include){
 words(prompts[question][0],800,1510,42,ink,SERIF,'bold','center',2);
 line(c,[[800,1600],[800,1885]],rule,1.4);
 pair.forEach((s,i)=>{
  let x=i===0?464:1136,buf='',rows=[];
  c.font='bold 39px '+SERIF;
  for(let v of s.answer){if(c.measureText(buf+v).width>557&&buf){rows.push(buf);buf=''}buf+=v}
  if(buf)rows.push(buf);
  words(s.name,x,1621,32,inks[s.ink][0],SERIF,'bold','center',3);
  rows.forEach((r,j)=>words(r,x,1742+56*(j-(rows.length-1)/2),39,ink,SERIF,'bold','center',1));
  c.save();c.translate(x-127,1820);penstroke(c,s.points,s.ink,254,88,.97,false);c.restore()
 })
 }else{
 words('见 字 如 蝶',800,1590,56,red,SERIF);
 words(inks[pair[0].ink][7]+'   ×   '+inks[pair[1].ink][7],800,1698,38,gold);
 c.save();c.globalAlpha=.85;stamp(c,901,1836,1.59,.14);c.restore()
 }
 const now=new Date();
 words([now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('  ·  '),800,1950,31,gold,LATIN,'normal','center',4);
 return cv
}
function showPostcard(info,art){
 Snd.play('read');
 modal.innerHTML='<button aria-label="关闭" class="x circle">'+icon('close')+'</button><h2>收藏这封蝶笺</h2><img class="print" alt="蝶笺预览，可长按存图"><label class="check"><input id="include" type="checkbox" checked>印上两人的回答和落款</label><button class="solid" id="savePNG">'+icon('save')+'下载高清图片</button><small class="tip">在微信里可长按上方图片保存</small>';
 const preview=$('.print'),btn=$('#savePNG');
 if(/MicroMessenger/i.test(navigator.userAgent)){
   btn.textContent='查看大图，长按保存';
   btn.onclick=()=>{};
 }
 let include=$('#include');
 function paint(){
 const cv=postcard(info,art,include.checked);
 preview.src=/MicroMessenger/i.test(navigator.userAgent)?cv.toDataURL('image/jpeg',.95):cv.toDataURL('image/png')
 }
 include.onchange=paint;
 $('.x').onclick=()=>modal.close();
 btn.onclick=()=>{if(/MicroMessenger/i.test(navigator.userAgent)){zoomPrint(preview.src);return}let a=document.createElement('a');a.download=info.title+'-'+info.serial+(include.checked?'·蝶笺':'')+'.png';a.href=preview.src;document.body.append(a);a.click();a.remove();Snd.play('save')};
 modal.addEventListener('close',()=>{preview.removeAttribute('src');modal.innerHTML=''}, {once:true});
 modal.showModal();paint()
}
