const $=s=>document.querySelector(s);
const icon=(key)=>'<svg class="ic" aria-hidden="true"><use href="#'+key+'"/></svg>';
const SERIF='"Songti SC", "STSong","Noto Serif CJK SC",SimSun,serif', LATIN='Baskerville,"Times New Roman",serif';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function paperTile(){
 const cv=makeCanvas(456,456),ctx=ctxFor(cv),d=ctx.createImageData(456,456),rnd=rand(127);
 for(let i=0;i<d.data.length;i+=4){let k=rnd(),t=(k>.985?216:255)-Math.pow(rnd(),3)*21;d.data.set([t,t-1,t-2,220],i)}
 ctx.putImageData(d,0,0);
 for(let i=0;i<560;i++){let x=rnd()*456,y=rnd()*456;line(ctx,[[x,y],[x+12*rnd()-6,y+16*rnd()-8]],'#a484561f',.35+rnd()*.84)}
 return cv;
}
const texture=paperTile();document.documentElement.style.setProperty('--grain','url('+texture.toDataURL()+')');
function flower(c,x,y,size,angle,s){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size*.74);let rnd=rand(s),C='#947442',base='#f9f1dc';
 for(let i=0;i<11;i++){
 c.save();c.rotate(TAU*i/11+(rnd()-.5)*.24);c.scale(.9+rnd()*.3,.84+rnd()*.26);
 let f=2+rnd()*11;
 function pt(u,v){
 let w=Math.sin(v*PI*.736)*34;
 return [(w+Math.sin(v*6)*2.4)*u+f*v*v, -v*(101+(1-u*u)*6+1.6*Math.sin(u*7)+2.9*Math.sin(u*10))];
 }
 let pts=[];for(let j=0;j<=32;j++)pts.push(pt(-1,j/32));for(let j=0;j<=56;j++)pts.push(pt(j/28-1,1));for(let j=32;j>=0;j--)pts.push(pt(1,j/32));
 line(c,pts,base,0,true);line(c,pts,C,.9);
 for(let j=0;j<26;j++){let u=(j+rnd())/13-1,end=rnd()<.55?.42+.42*rnd():1;line(c,Array.from({length:22},(_,j)=>pt(u,end*j/21)),C,rnd()*.58+.16)}
 c.restore()
 }
 for(let i=0;i<230;i++){let a=rnd()*TAU,r=23*Math.sqrt(rnd());ellipse(c,Math.cos(a)*r,Math.sin(a)*r,1.2,1.9,C,a)}
 c.restore()
}
function fern(c,x,y,a,k,seed){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);let rnd=rand(seed);
 let col='#836d40';path(c,'M0 0 Q-6 -100 42 -185',null,col,1.3);
 for(let j=1;j<=11;j++){
 let t=j/12,L=48*(1-t)+16;
 for(let s of [-1,1]){
 c.save();c.translate(54*t*t-12*t,15*t*t-200*t+5*s);
 c.rotate(t*.38+s*(.62+rnd()*.43));c.scale(L/65,L/70);
 path(c,'M0 0Q-15 -15 -4 -45L0 -72 Q15 -24 0 0','#faf2df',col,.9);
 for(let i=-3;i<5;i++)path(c,'M0 0 Q'+(i*3)+' -22 0 -70',null,col,.44);
 c.restore()
 }
 }
 c.restore()
}
function botany(c,w,h,tiny=false){
 c.save();c.translate(0,h);let k=Math.min(w/1350,h/812)*(tiny?1.42:1);c.scale(k,k);let col='#866534';
 c.globalAlpha=.34;
 path(c,'M16 60 Q80 -130 -17 -258 M42 30 Q-2 -83 117 -174 M55 61 Q42 -52 216 -33 Q293 -23 344 -65',null,col,1.55);
 fern(c,70,-25,.89,.92,2);fern(c,27,-55,-.32,.7,21);fern(c,35,-107,.32,.55,17);
 flower(c,-4,-242,1.03,-.72,18);flower(c,105,-161,.54,-.4,345);
 c.restore();
 c.save();c.translate(w,h);c.scale(-k,k);c.globalAlpha=.26;
 path(c,'M-9 42Q120 -57 9 -253 M29 10 Q33 -70 133 -98 M42 -6 Q101 -39 288 7',null,col,1.35);
 fern(c,43,-39,-.44,1.22,421);fern(c,11,-7,1.01,.78,71);
 flower(c,137,-96,.58,.75,21);flower(c,21,-257,.77,-.43,128);
 c.restore()
}
function resizeFlora(){
 let c=$('#flora'),k=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;
 c.width=Math.round(k*w);c.height=Math.round(k*h);let ctx=ctxFor(c);ctx.scale(k,k);botany(ctx,w,h,w<650)
}
resizeFlora();let floraTimer;
addEventListener('resize',()=>{clearTimeout(floraTimer);floraTimer=setTimeout(resizeFlora,120)});
function stamp(c,x,y,k,ang=0){
 c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);let col='#aa402b';
 c.strokeStyle=col;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
 for(let r of [50,47,31]){c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=r===50?1.65:.86;c.stroke()}
 function curved(str,a,span,r,sz,fam=LATIN){
  c.font='bold '+sz+'px '+fam;
  Array.from(str).forEach((v,i)=>{c.save();c.rotate(a+span*(i/(str.length-1)-.5));c.fillText(v,0,r);c.restore()})
 }
 curved('蝴蝶邮局',0,1.85,-39,13,SERIF);curved('BY AIR',0,-1.53,40,11);
 c.font='14px serif';c.fillText('✦',-39,2);c.fillText('✦',39,2);
 c.lineJoin='round';c.lineCap='round';
 for(let i of [-1,1]){
 c.save();c.scale(i,1);
 path(c,'M0 10 Q-1 -12 -22 -15 Q-24 -4 -13 1 C-28 5 -14 21 0 10Z M-21 -13 L-3 6 L-13 12 M0 -3 Q0 -11 -6 -16 M-14 1 L-7 1',null,col,1.45);
 c.restore()
 }
 path(c,'M0 -4V15',null,col,2);
 for(let i=-2;i<=2;i++){
 let pts=[];for(let j=0;j<=112;j++){pts.push([-59-j,Math.sin(j*.097+.78)*4+i*8])}
 line(c,pts,col,1.25)
 }
 c.restore()
}
function post(){const cv=makeCanvas(736,356);cv.className='postmark';stamp(ctxFor(cv),551,176,3.2);cv.setAttribute('aria-hidden','true');return cv}
function compose(sides,k){
 return {sides:sides.map((s,i)=>Butterfly.wing({...s,left:i===0},k)),body:Butterfly.body(k),traces:sides.map((s,i)=>s.points?Butterfly.starPoints(s.points,i===0):null)}
}
function drawSpec(c,art,x,y,k,angle,fold=0,turn=0,hover=0,trace=3) {
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
 for(let i=0;i<2;i++){
 let side=i===0?-1:1;
 c.save();c.scale(side,1);
 let a=clamp(fold+turn*side,-.18,1.555),f=Math.cos(a);
 c.transform(f,-.123*Math.sin(a)+hover*.021,0,1,side*2,0);
 c.drawImage(art.sides[i],0,-ORGY,WINGW,WINGH);
 let trail=art.traces[i],progress=trace-i*.21;
 if(trail&&progress>0&&progress<=1){
  c.translate(200,-100);c.rotate(-.52);let pos=progress*(trail.length-1),j=Math.min(trail.length-2,Math.floor(pos)),u=pos-j;
  let x=lerp(trail[j][0],trail[j+1][0],u),y=lerp(trail[j][1],trail[j+1][1],u);
  c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,6*progress,6*(1-progress));
  c.lineCap='round';c.lineJoin='round';line(c,trail.slice(Math.max(0,j-9),j+1).concat([[x,y]]),'#ffdf86',3.3);
  let g=grad(c.createRadialGradient(x,y,1,x,y,31),['#fffae8','#ffae3168','#ff7e0200']);ellipse(c,x,y,32,32,g);shine(c,x,y,21,.88);
 }
 c.restore();
 }
 c.drawImage(art.body,-135,-ORGY,270,WINGH);c.restore()
}
function shine(c,x,y,r,k){
 c.save();c.translate(x,y);c.globalAlpha=k;c.scale(r,r);
 path(c,'M0 -1Q.05 -.13 .76 0Q.05 .1 0 1Q-.05 .13 -.76 0Q-.05 -.1 0 -1','#be8f41');
 c.restore()
}
let stopScene=()=>{};
function exhibit(el,art,mode,seed=74){
 stopScene();
 let cv=el.querySelector('.flightcanvas'),c=ctxFor(cv),t0=performance.now(),last=-3000,swoop=-9999,raf,px=0,py=0,fx=0,fy=0,
 rnd=rand(seed),front=mode==='front',R=()=>rnd()-.5;
 let particles=Array.from({length:108},(_,i)=>[R(),R(),rnd(),rnd()*TAU,rnd()*6+2]);
 let w=0,h=0,K=1,sky=null,sc=null,kr=1;
 let resize=()=>{w=el.clientWidth;h=el.clientHeight;K=Math.min(2.25,Math.max(1.4,devicePixelRatio||1));cv.width=Math.round(w*K);cv.height=Math.round(h*K)};
 resize();let ro=new ResizeObserver(()=>{resize();last=-500;});ro.observe(el);
 const onmove=e=>{let rect=el.getBoundingClientRect();px=clamp((e.clientX-rect.left)/w-.5,-.68,.68);py=clamp((e.clientY-rect.top)/h-.5,-.68,.68)};
 const leave=()=>{px=0;py=0};
 el.addEventListener('pointermove',onmove);el.addEventListener('pointerleave',leave);
 function frame(now){
 raf=requestAnimationFrame(frame);if(document.hidden||!w||!h||now-last<(reduce.matches?300:1000/50))return;last=now;
 let t=reduce.matches?4:(now-t0)*.001,u=reduce.matches?6:(now-swoop)*.001;
 let gentle=Math.sin(t*1.83),opening=1-Math.pow(1-clamp(t/(front?.75:1.67)),3);
 fx=lerp(fx,px,.08);fy=lerp(fy,py,.08);if(reduce.matches)fx=fy=0;
 let pw=clamp(u/3.1),flying=pw<1,amp=Math.sin(PI*pw)**2,phase=pw*TAU;
 if(!flying&&sky){sky.remove();sky=null;sc=null}
 c.setTransform(K,0,0,K,0,0);c.clearRect(0,0,w,h);
 let x=w*(.5+fx*.025),
 y=h*((front?.485:.471)+fy*.032+gentle*.01);
 let k=Math.min(w/909,h/793)*(front?1:1.04);
 let big=Math.pow(Math.cos(t*1.18)*.5+.5,8),slow=.155+.09*Math.sin(t*1.38)+big*.34;
 let fold=lerp(front?.92:1.539,slow,opening)+Math.pow(1-opening,.72)*Math.sin(15*t)*.19;
 if(flying)fold=lerp(fold,.82+.63*Math.sin(u*25),Math.pow(amp,.28));
 let angle=(front?-.164:0)+Math.sin(t*.88)*.031+fx*.081+1.02*Math.sqrt(amp)*Math.cos(phase*2.1);
 let real=k*(.73+.27*opening)*(1-.68*Math.pow(amp,.52));
 c.save();c.translate(w/2,h/2);c.scale(k,k);
 for(let [a,b,v,p,d] of particles){
 let r=t*.26+p;
 let tx=a*898,ty=b*716;
 if(!front&&t<2.7){let power=1-(1-clamp(t/2.7))**4;tx*=power;ty*=power}
 let op=(.6+.37*Math.sin(t*1.4+p))*(.31+v*.69);
 if(v>.87)shine(c,tx+5*Math.cos(r),ty+Math.sin(r)*10,d,op);
 else {c.globalAlpha=op;ellipse(c,tx+5*Math.cos(r),ty+8*Math.sin(r),.3+1.5*v,.6+1.46*v,v>.36?'#b88939':'#6d644d');c.globalAlpha=1}
 }
 c.restore();
 let layer=c,ratio=K;
 if(flying){
  if(!sky){
   kr=Math.min(2,devicePixelRatio||1,2440/Math.max(innerWidth,innerHeight));
   sky=makeCanvas(kr*innerWidth,kr*innerHeight);sky.className='sky';document.body.append(sky);sc=ctxFor(sky);
  }
  const rect=el.getBoundingClientRect(),cx=rect.left+x,cy=rect.top+y,sw=innerWidth,sh=innerHeight;
  function flight(t){
   let q=t*TAU,z=Math.pow(Math.sin(PI*t),1.7),v=front?-1:1;
   return [lerp(cx,sw*(.5+.387*Math.sin(q)*v),Math.pow(z,.49)),lerp(cy,sh*(.42-.264*Math.sin(q*2+.21)),Math.pow(z,.54))]
  }
  sc.setTransform(kr,0,0,kr,0,0);sc.clearRect(0,0,sw,sh);
  for(let i=0;i<76;i++){
   let v=clamp((u-i*.012)/3.1),[xx,yy]=flight(v),alpha=(1-i/76)*Math.sin(PI*v)*.87;
   shine(sc,xx+Math.cos(i*45)*(i*.24),yy+Math.sin(i*34)*(i*.29),2.3+(i%6),alpha)
  }
  ;[x,y]=flight(pw);layer=sc;ratio=kr
 }
 layer.save();layer.globalAlpha=.145;layer.filter='blur('+Math.max(6,14*k*ratio)+'px) brightness(0.18)';
 drawSpec(layer,art,x+k*6,y+k*(25+12*fold),real*.968,angle,fold,fx*.17,fy);layer.restore();
 drawSpec(layer,art,x,y,real,angle,fold,fx*.17,fy,(t-.54)/1.18);
 }
 raf=requestAnimationFrame(frame);
 stopScene=()=>{cancelAnimationFrame(raf);ro.disconnect();if(sky)sky.remove();el.removeEventListener('pointermove',onmove);el.removeEventListener('pointerleave',leave)};
 return ()=>{if(performance.now()-swoop>2950){swoop=performance.now();Snd.play('fly',seed);if(reduce.matches)notify('已按系统偏好减少动态效果。')}}
}
