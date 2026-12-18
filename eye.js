// Web port of SceneEye.h, with the loading screen's tick ring, shock rings and sparks
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,R=58;
const N=a=>`rgba(26,148,255,${a})`,I=a=>`rgba(140,209,255,${a})`;
let mx=-1e5,my=0,pulse=0,open=0,shut=0,lock=0,lv=0,target=0,spin=0,gx=0,gy=0,sparks=[];
const host=document.querySelector('.eye'),cv=host&&document.createElement('canvas');
const bg=document.body.appendChild(document.createElement('canvas'));bg.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
const b=bg.getContext('2d'),dots=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()*1.8+.4]);
let bolts=[],burst=0;
function clunk(){pulse=1;target+=TAU/8;burst=45}
function ember(box,power){const a=Math.random()*TAU,r=box.width*.31,v=(20+Math.random()*90)*power;
sparks.push({x:box.x+box.width/2+Math.cos(a)*r,y:box.y+box.height/2+Math.sin(a)*r,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30*power,age:0,max:1.8+Math.random()*2})}
if(host){host.innerHTML='';host.append(cv);cv.style.cssText='width:100%;aspect-ratio:1;cursor:pointer';cv.onclick=()=>{shut=.45;setTimeout(clunk,450)};setTimeout(clunk,900)}
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});
document.querySelectorAll('.d[href],.btn').forEach(d=>d.addEventListener('pointerenter',clunk));
let last=0;
function frame(ms){
const t=ms/1000,dt=Math.min(t-last,.05);last=t;
if(bg.width!==innerWidth||bg.height!==innerHeight){bg.width=innerWidth;bg.height=innerHeight}b.clearRect(0,0,bg.width,bg.height);b.globalCompositeOperation='lighter';
for(const d of dots){d[1]+=dt*(.012+d[2]*.012);if(d[1]>1){d[0]=Math.random();d[1]=0}b.fillStyle=I(.45*Math.sin(Math.PI*Math.min(d[1],1)));b.beginPath();b.arc(d[0]*bg.width,d[1]*bg.height,d[2]*.8,0,TAU);b.fill()}
if(host){const box=host.getBoundingClientRect();if(Math.random()<dt*14*open)ember(box,.6);for(;burst>0;burst--)ember(box,2)}
sparks=sparks.filter(p=>(p.age+=dt)<p.max);
for(const p of sparks){p.vx*=Math.exp(-1.2*dt);p.vy=p.vy*Math.exp(-.6*dt)+170*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
const f=(1-p.age/p.max)**1.5,tx=p.x-p.vx*.05,ty=p.y-p.vy*.05;b.lineCap='round';
for(const [lw,c] of [[5,N(.12*f)],[1.6,I(.9*f)]]){b.strokeStyle=c;b.lineWidth=lw;b.beginPath();b.moveTo(tx,ty);b.lineTo(p.x,p.y);b.stroke()}}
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
const jag=(a,z,off,o=[a])=>{if(off<1.2){o.push(z);return o}const k=Math.random()-.5,m=[(a[0]+z[0])/2-(z[1]-a[1])*k*off/25,(a[1]+z[1])/2+(z[0]-a[0])*k*off/25];jag(a,m,off/2,o);jag(m,z,off/2,o);return o};
if(Math.random()<dt*(3+pulse*40)){const a=Math.random()*TAU,main=jag(P(a,R*1.02),P(a+(Math.random()-.5)*1.3,R*(1.3+Math.random()*.25)),9),q=main[main.length>>1];
bolts.push({life:1,paths:[[main,1],[jag(q,[q[0]*1.18+(Math.random()-.5)*24,q[1]*1.18+(Math.random()-.5)*24],7),.5]]})}
g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';
bolts=bolts.filter(o=>(o.life-=dt*5)>0);
for(const o of bolts){const f=o.life*(.6+.4*Math.random())*open;for(const [pts,w] of o.paths){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));
for(const [lw,c] of [[7,N(.07*f)],[3,N(.22*f)],[1.2,I(.7*f)],[.45,`rgba(255,255,255,${f})`]]){g.strokeStyle=c;g.lineWidth=lw*w;g.stroke()}}}
g.restore();
}
if(!still)requestAnimationFrame(frame)}
if(still){open=1;last=1;frame(1000)}else requestAnimationFrame(frame);
})();

// shutter transition: an aperture closes over the page, then opens on the next one
(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:99;pointer-events:none';document.body.append(c);
const g=c.getContext('2d');let run=0;
function play(from,to,done){const id=++run,start=performance.now();
(function step(now){if(id!==run)return;const k=Math.max(0,Math.min((now-start)/700,1)),open=from+(to-from)*(k<.5?4*k*k*k:1-(-2*k+2)**3/2);
if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
const w=c.width,h=c.height,full=(Math.hypot(w,h)/2)*1.12,r=full*open,L=full*4,n=8,st=Math.PI*2/n;
g.clearRect(0,0,w,h);
if(open<.999){g.save();g.translate(w/2,h/2);g.rotate((1-open)*1.2);
const V=i=>[Math.cos(i*st)*r,Math.sin(i*st)*r],D=i=>{const a=i*st+st/2+Math.PI/2;return[Math.cos(a),Math.sin(a)]},E=(p,d)=>[p[0]+d[0]*L,p[1]+d[1]*L];
for(let i=0;i<n;i++){const a=V(i),z=V(i+1),p=E(z,D(i)),q=E(a,D(i-1)),m=i*st+st/2;
const gr=g.createLinearGradient(Math.cos(m)*r,Math.sin(m)*r,Math.cos(m)*(r+full*.7),Math.sin(m)*(r+full*.7));gr.addColorStop(0,'#10285a');gr.addColorStop(1,'#030814');
g.beginPath();g.moveTo(...a);g.lineTo(...z);g.lineTo(...p);g.lineTo(...q);g.closePath();g.fillStyle=gr;g.fill();g.strokeStyle=gr;g.lineWidth=1;g.stroke()}
for(let i=0;i<n;i++){const a=V(i),p=E(V(i+1),D(i));for(const [lw,col] of [[9,'#1e90ff22'],[1.5,'#4aa8ff']]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(...a);g.lineTo(...p);g.stroke()}}
g.restore()}
if(k<1)requestAnimationFrame(step);else done&&done()})(start)}

if(sessionStorage.getItem('efe')){sessionStorage.removeItem('efe');play(0,1)}
addEventListener('pageshow',e=>{if(e.persisted)play(0,1)});
document.querySelectorAll('a[href]').forEach(a=>{const u=a.getAttribute('href');if(u[0]==='#'||a.origin!==location.origin)return;
a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();play(1,0,()=>{sessionStorage.setItem('efe',1);location.href=a.href})})});
})();
// cards: light follows the cursor, panels tilt toward it
document.querySelectorAll('.d[href]').forEach(d=>{
d.addEventListener('pointermove',e=>{const r=d.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;d.style.setProperty('--mx',x*100+'%');d.style.setProperty('--my',y*100+'%');d.style.transform=`perspective(700px) rotateX(${(.5-y)*9}deg) rotateY(${(x-.5)*12}deg) translateY(-6px)`});
d.addEventListener('pointerleave',()=>d.style.transform='')});
// boot text on the main page
const bt=document.getElementById('boot');if(bt){const lines=['Initializing core...','Optical sensor online','Eternal Forge ready'];let li=0,ci=0;
(function type(){const l=lines[li];bt.textContent=l.slice(0,++ci);if(ci<l.length)return setTimeout(type,35);if(li<lines.length-1){setTimeout(()=>{li++;ci=0;type()},550)}})()}
