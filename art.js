const PI=Math.PI, TAU=PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),
lerp=(a,b,t)=>a*(1-t)+b*t, pick=(a,n)=>a[(n>>>0)%a.length];
function rand(n){return ()=>{n=n+0x6D2B79F5|0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return ((x^x>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261; for(let i=0;i<s.length;i++) h=Math.imul(s.charCodeAt(i)^h,16777619);return h>>>0}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c}
function ctxFor(c){return c.getContext('2d')}
function path(c,d,fill,stroke,width=1){let p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}}
function ellipse(c,x,y,w,h,col,rot=0){c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),rot,0,TAU);c.fillStyle=col;c.fill()}
function grad(g,stops){stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s));return g}
function line(c,p,col,width=1,close=false){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close){c.closePath();c.fillStyle=col;c.fill()}else{c.lineWidth=width;c.strokeStyle=col;c.stroke()}}
const inks=[
/* shade • field • sunlit • secondary dark • contrast • edge light • ink • paper name */
['#092851','#036da1','#49e8db','#253983','#34adc4','#eab358','#071928','孔雀青'],
['#902120','#fa4220','#ff9f42','#be2331','#ff6925','#ffd073','#251b20','朱砂红'],
['#182361','#3645b2','#7cbafc','#472b89','#7358d5','#e5af61','#101831','群青'],
['#0f3d3a','#22735f','#8adba2','#11455a','#46b99a','#f7be59','#102526','松石绿'],
['#591d4a','#b73568','#ff98a4','#723366','#e55386','#efac59','#2a182a','胭脂粉'],
['#93341a','#ec8a1d','#ffdf72','#b0381e','#ff9d29','#f9df9b','#2a2122','藤黄'],
['#422457','#8540a9','#e0a4ef','#2c3a83','#bb75e2','#ffb761','#20182e','紫藤'],
['#25313f','#6d8292','#f9edca','#243c52','#94afbd','#ff7d44','#141f2b','月白']
];
const WINGW=428,WINGH=668,ORGY=326;
const Butterfly=(()=>{
function granulate(c,K,rnd){
 let cv=c.canvas,w=cv.width,h=cv.height,dat=c.getImageData(0,0,w,h),v=dat.data;
 let grid=Float32Array.from({length:65536},()=>rnd()-.5);
 function noise(x,y){let i=x|0,j=y|0,u=x-i,r=y-j,a=(j&255)*256,b=((j+1)&255)*256;return lerp(lerp(grid[a+(i&255)],grid[a+((i+1)&255)],u),lerp(grid[b+(i&255)],grid[b+((i+1)&255)],u),r)}
 for(let y=0;y<h;y++){
 let y0=y/K-ORGY;
 for(let x=0;x<w;x++){
 let i=(y*w+x)*4;if(!v[i+3])continue;
 let x0=x/K,y1=y0+360;
 let n=noise(x0*.04,y1*.04),f=noise(x0*.23,y1*.23);
 let g=noise(x0*.71,y1*.71);
 let d=rnd()-.5,gain=(n*.23+f*.25+g*.37+d*.28);
 let sc=1+gain,add=(d*24+g*20+f*11+n*8)+(d>.484?rnd()*59:0);
 v[i]=v[i]*sc+add;v[i+1]=v[i+1]*sc+add;v[i+2]=v[i+2]*sc+add;
 }
 }
 c.putImageData(dat,0,0);
}
function eye(c,x,y,r,rot,p,rnd){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(r,r*.81);
 let cols=[p[6],p[3],p[2],p[6],p[5],'#fff4cf',p[6],p[0],p[6]];
 [1.36,1.22,1.14,1,.79,.64,.59,.4,.32].forEach((r,i)=>{
 let pts=[];for(let j=0;j<100;j++){let t=j*TAU/100,rr=r*(1+.031*Math.sin(3*t)+.06*rnd());pts.push([rr*Math.cos(t),rr*Math.sin(t)+(i>4?.13:0)])}line(c,pts,cols[i],0,true)});
 for(let i=0;i<130;i++){let a=rnd()*TAU,t=.77+rnd()*.61,u=Math.cos(a),v=Math.sin(a);line(c,[[u*t,v*t],[u*(t+.1),v*(t+.12)]],rnd()>.45?'#ffeab657':'#10081b58',.018)}
 ellipse(c,-.21,.31,.23,.09,p[2],.34);ellipse(c,-.37,-.16,.082,.08,'#fff8d5'); c.restore()
}
function wing(spec,K=2){
 let {seed,ink,shape=0,points}=spec,rnd=rand(seed),p=inks[ink],inked=p[6],light='#fff0c9';
 let cv=makeCanvas(WINGW*K,WINGH*K),c=ctxFor(cv);c.scale(K,K);c.translate(0,ORGY);
 c.lineCap='round';c.lineJoin='round';
 let flare=shape===0?1:shape===1?.16:shape===2?.70:.46;
 let lobe=shape===2?1:shape===1?.5:0;
 const R=()=>rnd()-.5, a=R()*17,b=R()*14,jit=rnd(),wild=spec.wild??.48;
 function fan(back){
 const e=back?[
 [3,4,152,-24,0,-2,12],[38,14,254,5,-2,-6,10],[50,26,260,72,12,-6,-2],
 [58,39,237+a*.42,128,11,-12,1],[61,50,207+b*.65,173,18,-6,2],
 [56,62,165+a*.51,209+12*lobe,17,1,0],[44,67,120,232+15*lobe+b*.52,17,-5,0],
 [29,60,76,226+lobe*14,5,6,5],[16,42,39,205+b*.5,-4,9,9],[9,25,17,166,-6,1,6],[4,14,3,116,-5,4,4]
 ]:[
 [4,-11,16,-51,2,1,2],[42,-72,69-b*.4,-128,-7,0,4],[92,-120,143,-187-a*.65,-8,-4,6],
 [127,-134,228,-229-a,-7,-6,5],[145,-126,309+b*.4,-248-a-8*flare,-13,-7,8],
 [146,-112,355+33*flare+b,-234-31*flare-a,-1,-20,12],
 [141,-89,357+13*flare+b,-190-a*.8,14,-21,5-6*flare],
 [123,-62,349+b,-138-a*.5,19,-12,3-7*flare],
 [94,-40,329+b*.63,-76,24,-10,4-10*flare],
 [66,-23,312+b*.55,-19+a*.33,18,1,3-9*flare],
 [45,-13,288+b*.4,30,20,3,3-7*flare],
 [21,-6,241,65+a*.5,13,11,6],
 [6,-2,163,61+a*.48,8,10,6],[3,4,74,38,1,4,2],[3,9,7,19,0,2,1]
 ];
 let N=e.length-1,baseX=back?4:3,baseY=back?15:-5;
 function rib(i,t){let [x,y,x1,y1,dx,dy]=e[i],u=4*t*(1-t);return [lerp(x,x1,t)+u*dx,lerp(y,y1,t)+u*dy]}
 function at(i,t,s=.5){let A=rib(i,t),B=rib(i+1,t),[x,y]=[lerp(A[0],B[0],s),lerp(A[1],B[1],s)];
 let v=4*s*(1-s)*t*t*e[i][6],r=Math.max(1,Math.hypot(x,y));return [x+v*x/r,y+v*y/r]}
 function along(i,t,t1,s=.5,n=24){let arr=[];for(let j=0;j<=n;j++)arr.push(at(i,lerp(t,t1,j/n),s));return arr}
 let outline=[[baseX,baseY]],mid=[];
 for(let i=0;i<N;i++){for(let j=0;j<=36;j++){
 let s=j/36,pt=at(i,1,s),rough=(.6+.4*wild)*(R()*2.25+Math.sin(s*18)*.66);pt[0]+=rough;pt[1]+=R()*1.4;outline.push(pt)
 }mid.push(rib(i,0))}
 mid.push(rib(N,0));outline.push([baseX,baseY]);
 if(back&&flare>.25){
 c.save();c.translate(120,228+lobe*14+b*.52);c.scale(.84+wild*.4,flare*(.8+.22*wild));
 path(c,'M -22 -27 Q 1 -1 3 39 C 5 63 -4 85 9 98 C 23 111 28 88 23 70 C 20 56 7 33 12 10 Q 13 -13 27 -30 Z',inked);
 path(c,'M -8 -28 Q 11 15 12 61 Q 13 87 19 86 Q 14 72 12 45 Q 6 6 9 -22',p[1]);
 for(let k=0;k<650;k++){let y=rnd()*110-20,x=6+.128*y+5*R();ellipse(c,x,y,rnd()*.7,rnd()*2,k%3===2?p[2]+'55':'#ffde9588')}
 ellipse(c,14,91,4.3,6.4,p[5],-.18);c.restore()
 }
 line(c,outline,inked,0,true); c.save();c.clip();
 let field=grad(c.createRadialGradient(0,0,3,0,0,back?272:467),
 back?[[0,inked],[.21,p[0]],[.48,p[3]],[.68,p[1]],[.86,p[4]],[1,p[0]]]:
 [[0,inked],[.19,p[0]],[.34,p[1]],[.52,p[2]],[.69,p[4]],[.89,p[3]],[1,inked]]);
 line(c,mid,field,0,true);
 let margin=back?.692+.11*R():.715+.05*R(),unit=rnd();
 function mark(i,s0,s1,t0,t1,col,round=.17,tilt=0,rough=0){
 let pts=[];let count=round>.135?56:84;
 for(let k=0;k<count;k++){
 let h=k*TAU/count,co=Math.cos(h),si=Math.sin(h),k0=Math.sign(co)*Math.pow(Math.abs(co),round),k1=Math.sign(si)*Math.pow(Math.abs(si),round*1.55);
 let s=lerp(s0,s1,.5+.5*k1)+R()*rough*.65,t=lerp(t0,t1,.5+.5*k0)+k1*tilt+R()*rough;
 pts.push(at(i,t,s))
 }
 line(c,pts,col,0,true)
 }
 for(let i=0;i<N;i++){
 let main=back?(i>0&&i<9):(i>1&&i<12);
 let shift=back?.026*Math.sin(i*2):.026*Math.sin(i*2.5),t=margin+shift+.034*R(),tl=.018*R();
 if(!back&&i<4)t-=.13;
 if(!back&&i>11)t+=.095;
 if(!back&&i===4)t-=.19;
 if(!back&&i===5)t-=.11;
 if(back&&i>7)t-=.16;
 mark(i,-.01,1.01,-.01,t,field,.115,tl,.019);
 if(i>1&&i<N-1) {
 let high=back?(i>5?p[4]:p[2]):p[2],u=back?.14:0;
 mark(i,.04,.92,.09,t-.045,high+'35',.55,-.02,.019);
 if(unit>.46||back)mark(i,.068,.91,.04,t*.75,p[3]+'39',.51,tl,.014);
 for(let k=0;k<72;k++){
 let s=rnd(),d=.01+rnd()*t*.98;
 line(c,along(i,d,Math.min(d+rnd()*.35,t+.018),s,6),k%3===0?inked+'22':p[2]+'28',.23+rnd()*.94);
 }
 }
 if(main){
 let midt=back?.774+shift*.7:.805+shift*.7;
 if(!back&&i>=4&&i<=6)midt-=.064;
 let width=rnd()*.11+.68;
 let spot=back?(i<=3?p[2]:p[5]):(i<8?light:(ink===1||ink===5?light:p[2]));
 if(!back&&i===4)midt-=.08;
 if(!back&&i===5)width=.56;
 mark(i,.5-width/2,.5+width/2,midt-.049-(back?.016:0),midt+.036+R()*.046,spot,.68,tl*1.5,.011);
 if(back&&i>2)mark(i,.14,.86,midt-.005,midt+.064,inked,.77,tl,.01);
 if(!back&&i>=6&&i<=9&&jit>.31)mark(i,.34,.74,midt-.011,midt+.037,p[1]+'6f',.94,tl);
 mark(i,.1,.9,.925+R()*.02,.967,back?p[4]:light,.72,tl*.28,.012);
 mark(i,.17,.84,.944,.984,inked,.65,tl*.18,.01);
 if(i>2&&i<10&&(!back||i<6)){
 for(let s of [.19,.76])mark(i,s-.076,s+.066,.867,.893,i%2?p[5]:light,.92,.0,.009)
 }
 }
 for(let k=0;k<170;k++){let s=rnd(),d=t+(rnd()-.5)*.24,
 [x,y]=at(i,d,s);ellipse(c,x,y,.1+rnd()*.74,.4+rnd()*1.2,k%2?inked+'95':p[2]+'99',Math.atan2(y,x)-PI*.5)}
 for(let k=0;k<180;k++){let s=rnd(),d=.8+rnd()*.2,[x,y]=at(i,d,s);ellipse(c,x,y,rnd()*.57,rnd()*.83,k%4?light+'50':p[2]+'aa')}
 let streak=along(i,.12,.6,.52,24);
 line(c,streak,inked+'44',.58);line(c,along(i,.12,.55,.532),light+'57',.41)
 }
 for(let i=0;i<=N;i++){
 let vein=Array.from({length:41},(_,j)=>rib(i,j/40));let wid=1.25+rnd()*1.67;
 line(c,vein,inked+'68',wid+2);line(c,vein,inked,wid);
 line(c,vein.map(([x,y])=>[x,y-.5]),'#ffedbe5a',.45)
 }
 line(c,mid,inked,back?3.3:3);
 line(c,mid.map(([x,y])=>[x-1.7,y]),p[2]+'77',.86);
 for(let k=0;k<1350;k++){
 let dx=rnd(),x=dx*(back?65:157),y=back?.86*x:-.79*x;
 let u=R()*(back?55:70);
 let z=(rnd()*.62+.07)*(1-dx*.6);
 line(c,[[x,y+u],[x+rnd()*13,y+u+(back?7:-8)*rnd()]],k%3?inked+'50':p[2]+'71',z)
 }
 let shade=grad(c.createRadialGradient(0,0,0,0,0,back?155:239),[inked+'ea',inked+'64',inked+'00']);
 line(c,outline,shade,0,true);
 if(back){eye(c,82,168,24.2+wild*4,-.32,p,rnd);if(jit>.58)eye(c,142,161,11.4,.36,p,rnd)}
 else if(shape===1||shape===3)eye(c,283,-132,shape===1?30:18,.13,p,rnd);
 for(let k=0;k<3900;k++){
 let idx=~~(rnd()*N),[x,y]=at(idx,rnd(),rnd());
 let f=rnd();
 ellipse(c,x,y,.12+rnd()*.56,.18+rnd()*.87,f>.94?'#fff4b1bb':(f>.35?'#ffffeb37':inked+'54'),Math.atan2(y,x))
 }
 line(c,outline,inked,2.2);
 c.restore();
 }
 fan(true);
 c.save();c.translate(0,2);c.clip(new Path2D('M0 5 L251 -5 L252 60 L178 133 L0 70Z'));
 c.fillStyle=grad(c.createLinearGradient(0,20,-16,66),[inked+'fc',inked+'00']);c.fillRect(0,5,265,130);c.restore();
 fan(false);
 for(let k=0;k<820;k++){
 let a=R()*2.60,d=rnd()**2*70,x=Math.cos(a)*d,y=Math.sin(a)*d;
 line(c,[[x*.62,y*.62],[x+4,y+1]],k%3?inked+'b8':p[2]+'49',.25+rnd()*1.25)
 }
 granulate(c,K,rnd);
 if(points&&points.length>1)writeStars(c,starPoints(points,spec.left));
 return cv
}
function starPoints(pts,left){
 let xx=pts.map(a=>a[0]),yy=pts.map(a=>a[1]),l=Math.min(...xx),t=Math.min(...yy),w=Math.max(...xx)-l,h=Math.max(...yy)-t,
 scale=Math.min(163/Math.max(.001,w),89/Math.max(.001,h),400);
 return pts.map(([x,y])=>[(x-l-w/2)*scale*(left?-1:1),(y-t-h/2)*scale]);
}
function writeStars(c,q){
 c.save();c.translate(200,-100);c.rotate(-.52);c.globalCompositeOperation='source-atop';

 c.shadowColor='#1a0a04ad';c.shadowBlur=4;
 line(c,q,'#2913018a',4.1);c.shadowBlur=0;line(c,q,'#ffc054',2.55);line(c,q,'#fffdd5',1.38);
 let n=Math.min(6,q.length);
 for(let j=0;j<n;j++){let [x,y]=q[Math.round(j/(n-1)*(q.length-1))];
 let r=(j===0||j===n-1)?3.6:1.9;
 ellipse(c,x,y,r,r,'#fff3b8');ellipse(c,x,y,r*.5,r*.5,'#fffeed');
 if(j===0||j===n-1){let points=[];for(let i=0;i<8;i++){let a=PI*i/4+.49,d=i%2?2:10;points.push([x+d*Math.cos(a),y+d*Math.sin(a)])}line(c,points,'#fff8d3',0,true)}
 }
 c.restore()
}
function body(K=2){
 let cv=makeCanvas(270*K,WINGH*K),c=ctxFor(cv);c.scale(K,K);c.translate(135,ORGY);c.lineCap='round';
 let rnd=rand(2006);
 for(let dir of [1,-1]){
 c.save();c.scale(dir,1);
 path(c,'M3 -60 Q 16 -138 86 -200',null,'#1c191a',1.62);
 path(c,'M 79 -193 Q 85 -204 93 -207 C 98 -204 87 -196 79 -193','#161416');
 path(c,'M 9 -29 Q 16 -69 34 -84 M5 0 L38 38 L38 66',null,'#1b1612',1.8);
 ellipse(c,6.7,-51,5.4,7.2,'#0c0e11');ellipse(c,7,-53,1.3,1.5,'#dddaba');
 c.restore()
 }
 let g=grad(c.createLinearGradient(-15,0,15,-1),['#080d13','#292526','#646056','#1f2120','#0e1116','#04070c']);
 path(c,'M0 126 C -8 122 -11 36 -10 10 L10 10 C 11 36 10 116 0 126',g);
 for(let i=0;i<10;i++){let y=21+10*i,r=10-i*.62;path(c,'M'+(-r)+' '+y+'q '+r+' 6 '+2*r+' 0',null,'#04050bd6',2);
 ellipse(c,-r+2,y-1,1.8,2.3,'#d0ac6d');ellipse(c,r-2,y-1,1.8,2.3,'#b69765')}
 ellipse(c,0,-8,16.5,38,g);ellipse(c,0,-50,9.6,12,g);
 for(let i=0;i<2200;i++){
 let a=rnd()*TAU,d=rnd()**.5,x=16*d*Math.cos(a),y=35*d*Math.sin(a);
 line(c,[[x*.89,y-13],[x*1.19,y-7+rnd()*5]],i%4===0?(i%12===0?'#8cb5b381':'#dbc39269'):'#070e1499',.45+rnd()*.65)
 }
 for(let i=0;i<5;i++)for(let d of [-1,1])ellipse(c,d*(11+Math.sin(i)*2),-33+i*11,1.5,2.2,'#ead498',d*.2);
 return cv
}
return {wing,body,starPoints}
})();
