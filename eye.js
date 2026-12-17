// Web port of SceneEye.h, with the loading screen's tick ring, shock rings and sparks
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,R=58;
const N=a=>`rgba(26,148,255,${a})`,I=a=>`rgba(140,209,255,${a})`;
let mx=-1e5,my=0,pulse=0,open=0,shut=0,lock=0,lv=0,target=0,spin=0,gx=0,gy=0,sparks=[];
const host=document.querySelector('.eye'),cv=host&&document.createElement('canvas');
const bg=document.body.appendChild(document.createElement('canvas'));bg.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1';
const b=bg.getContext('2d'),dots=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()*1.8+.4]);
function clunk(){pulse=1;target+=TAU/8;for(let i=0;i<50;i++){const a=Math.random()*TAU,v=60+Math.random()*130;sparks.push([0,0,Math.cos(a)*v,Math.sin(a)*v,1])}}
if(host){host.innerHTML='';host.append(cv);cv.style.cssText='width:100%;aspect-ratio:1;cursor:pointer';cv.onclick=()=>{shut=.45;setTimeout(clunk,450)};setTimeout(clunk,900)}
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});
document.querySelectorAll('.d[href],.btn').forEach(d=>d.addEventListener('pointerenter',clunk));
let last=0;
function frame(ms){
const t=ms/1000,dt=Math.min(t-last,.05);last=t;
bg.width=innerWidth;bg.height=innerHeight;
for(const [x,y,r] of dots){b.fillStyle=I(.25+.25*Math.sin(t*2+x*40));b.beginPath();b.arc(x*bg.width,((y-t*.008*r)%1+1)%1*bg.height,r,0,TAU);b.fill()}
if(cv&&cv.clientWidth){
shut=Math.max(0,shut-dt);open+=((shut||t<.5?0:1)-open)*(1-Math.exp(-7*dt));pulse*=Math.exp(-3*dt);
lv+=((target-lock)*90-lv*9)*dt;lock+=lv*dt;spin+=dt*(open+pulse*5);
const box=cv.getBoundingClientRect(),w=box.width*devicePixelRatio;if(cv.width!==Math.round(w))cv.width=cv.height=Math.round(w);
const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,w);g.translate(w/2,w/2);g.scale(w/200,w/200);
const dx=mx-box.x-box.width/2,dy=my-box.y-box.height/2,len=Math.hypot(dx,dy)||1,k=mx<-9e4?0:Math.min(len/(box.width),1),ease=1-Math.exp(-10*dt);
gx+=(dx/len*k-gx)*ease;gy+=(dy/len*k-gy)*ease;
const P=(a,r,x=0,y=0)=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
const circle=(x,y,r,fill,col,lw)=>{g.beginPath();g.arc(x,y,r,0,TAU);if(fill){g.fillStyle=fill;g.fill()}if(col){g.strokeStyle=col;g.lineWidth=lw;g.stroke()}};
const line=(p,q,col,lw)=>{g.beginPath();g.moveTo(...p);g.lineTo(...q);g.strokeStyle=col;g.lineWidth=lw;g.stroke()};
const arc=(r,a,z,col,lw)=>{g.beginPath();g.arc(0,0,r,a,z);g.strokeStyle=col;g.lineWidth=lw;g.stroke()};
for(let i=0;i<5;i++)circle(0,0,R*(1.05+i*.09),N(open*(.08+.1*pulse)*(.75+.25*Math.sin(t*2.2))*(1-i*.17)));
for(let i=0;i<96;i++){const a=i*TAU/96,lit=((a-t*.9)%TAU+TAU)%TAU>TAU-.8;line(P(a,R*1.36),P(a,R*(i%4?1.46:1.55)),lit?I(1):N(.75),1.4)}
circle(0,0,R,'#05080f');
for(let i=0;i<24;i++){const a=i*TAU/24-TAU/4,m=!(i%6);line(P(a,R*(m?.8:.84)),P(a,R*.92),m?N(1):'#2e73b8',m?3:1.4)}
for(let i=0;i<6;i++){const a=-spin*.75+i*TAU/6;arc(R*.67,a,a+.74,'#2e73b8',5.2)}
const ri=R*.52,rp=R*.23,px=(Math.sin(t*.7)*.025+gx*.17)*R*open,py=(Math.cos(t*.5)*.02+gy*.17)*R*open;
const edge=a=>{const q=px*Math.cos(a)+py*Math.sin(a);return -q+Math.sqrt(Math.max(0,q*q-(px*px+py*py-ri*ri)))};
circle(0,0,ri*1.35,N(.1));circle(0,0,ri,'#e6f2ff');
for(let i=0;i<72;i++){const a=spin*.6+i*TAU/72,s=edge(a);line(P(a,s-1,px,py),P(a,s-(s-rp)*(i&1?.38:.62),px,py),N(.75),1)}
for(let i=0;i<6;i++){const a=-spin*.9+i*TAU/6;line(P(a,rp,px,py),P(a,edge(a),px,py),N(1),2)}
circle(px,py,rp*1.12,'#03050d',N(.9),1.6);circle(px,py,rp*.72,0,N(.8),1.2+pulse);circle(px,py,rp*.4,0,'#1a4d99',1);circle(px,py,rp*.16,N(.45+.55*pulse));circle(px-rp*.42,py-rp*.36,rp*.22,'#fff');
const rh=ri*open*1.02;
if(rh<ri){const tw=(1-open)*1.1,phi=Math.acos(rh/ri);
for(let i=0;i<8;i++){const a=tw+i*TAU/8;g.beginPath();g.arc(0,0,ri,a-phi,a+phi);g.fillStyle=i&1?'#0d1a2e':'#122440';g.fill()}
for(let i=0;i<8;i++){const a=tw+i*TAU/8;line(P(a,rh),P(a+phi,ri),N(.85),1.5);circle(...P(a+phi,ri*.9),1.8,I(.85))}}
circle(0,0,ri,0,N(1),2);circle(0,0,R,0,N(1),2.6);
for(let i=0;i<10;i++){const a=spin*.25+lock+i*TAU/10;arc(R+8,a,a+TAU/10*.82,N(.95),3.5)}
if(pulse>.05)circle(0,0,R+8+(1-pulse)*30,0,N(pulse*pulse),2);
// scan sweep and electricity, drawn around the eye without changing it
for(let i=0;i<14;i++)arc(R*1.2,t*1.7-i*.07,t*1.7-i*.07+.08,I(open*.45*(1-i/14)),7);
g.save();g.globalCompositeOperation='lighter';g.shadowColor='#2aa0ff';
for(let k=0;k<3+Math.round(pulse*6);k++){const step=Math.floor(t*14)+k*37,h=n=>{const v=Math.sin(step*12.9898+n*78.233)*43758.5453;return v-Math.floor(v)};
if(h(1)>.45+pulse*.5)continue;const a=h(2)*TAU,sweep=.35+h(3)*.6;g.beginPath();
for(let j=0;j<=9;j++){const p=P(a+sweep*j/9,R*(1.12+(h(j+4)-.5)*.22));j?g.lineTo(...p):g.moveTo(...p)}
g.shadowBlur=14;g.strokeStyle=N(.9*open);g.lineWidth=2.4;g.stroke();g.strokeStyle='#fff';g.lineWidth=.7;g.stroke()}
g.restore();
cv.style.filter=`drop-shadow(0 0 ${18+10*Math.sin(t*2.2)+30*pulse}px rgba(30,144,255,${.75*open}))`;
sparks=sparks.filter(s=>(s[4]-=dt*1.4)>0);
for(const s of sparks){const p=P(Math.atan2(s[3],s[2]),R);s[0]+=s[2]*dt*.5;s[1]+=s[3]*dt*.5;line([p[0]+s[0],p[1]+s[1]],[p[0]+s[0]+s[2]*.05,p[1]+s[1]+s[3]*.05],I(s[4]),1.2)}
}
if(!still)requestAnimationFrame(frame)}
if(still){open=1;last=1;frame(1000)}else requestAnimationFrame(frame);
})();

// shutter transition: an aperture closes over the page, then opens on the next one
(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:99;pointer-events:none';document.body.append(c);
const g=c.getContext('2d');let run=0;
function play(from,to,done){const id=++run,start=performance.now();
(function step(now){if(id!==run)return;const k=Math.max(0,Math.min((now-start)/550,1)),open=from+(to-from)*k*k*(3-2*k);
const w=c.width=innerWidth,h=c.height=innerHeight,full=Math.hypot(w,h)/2+40,r=full*open;
if(open<.999){g.translate(w/2,h/2);g.rotate((1-open)*1.4);
g.beginPath();g.rect(-full*2,-full*2,full*4,full*4);for(let i=8;i>0;i--)g.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r);g.closePath();g.fillStyle='#050d20';g.fill('evenodd');
g.shadowColor=g.strokeStyle='#1e90ff';g.shadowBlur=18;g.lineWidth=3;
for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(Math.cos(a+1.1)*full*1.6,Math.sin(a+1.1)*full*1.6);g.stroke()}}
if(k<1)requestAnimationFrame(step);else done&&done()})(start)}
if(sessionStorage.getItem('efe')){sessionStorage.removeItem('efe');play(0,1)}
addEventListener('pageshow',e=>{if(e.persisted)play(0,1)});
document.querySelectorAll('a[href]').forEach(a=>{const u=a.getAttribute('href');if(u[0]==='#'||a.origin!==location.origin)return;
a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();play(1,0,()=>{sessionStorage.setItem('efe',1);location.href=a.href})})});
})();
