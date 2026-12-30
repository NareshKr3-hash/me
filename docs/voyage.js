// World distances are in cable radii. Each chapter is 24 radii farther down the line.
function createVoyage(canvas,hud,links,tasks){
 const c=canvas.getContext('2d',{alpha:false}),tau=Math.PI*2;
 const {sin,cos,min,max,abs,pow}=Math;
 const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const colours=['#ffab58','#ffbd7d','#52f5dd','#41eaff','#5affe0','#b79aff','#89deff','#5effef'];
 let W,H,F,mobile,T,X,Y,Z,ink,motion;
 function resize(){
   W=innerWidth;H=document.querySelector('section').clientHeight;
   const dpi=min(devicePixelRatio,1.5,1800/W);
   canvas.width=Math.round(W*dpi);canvas.height=Math.round(H*dpi);c.setTransform(dpi,0,0,dpi,0,0);
   mobile=W/H<=1.25;F=min(W*1.1,H*.97);
 }
 function path(points,fill,stroke,width=1){
   c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function glow(x,y,r,tone,power=1){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,tone);g.addColorStop(.24,tone+'66');g.addColorStop(1,tone+'00');
   const a=c.globalAlpha;c.globalAlpha*=power;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=a;
 }
 function dot([x,y],r,tone){
   c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=tone;c.fill()
 }
 // Project a curved centreline relative to the tangent at the camera.
 function spine(z){
   const a=Z*.22,b=(Z+z)*.22,k=F/z;
   return [X+k*.83*(sin(b)-sin(a)-z*.22*cos(a)),Y+k*.5*(cos(b*.83)-cos(a*.83)+z*.1826*sin(a*.83)),k];
 }
 function radial([x,y,k],a,r=1){return [x+cos(a)*k*r,y+sin(a)*k*r]}
 function circle(s,r,start=0,end=tau,n=64){
   const pts=[];for(let j=0;j<=n;j++)pts.push(radial(s,start+(end-start)*j/n,r));
   return pts;
 }
 function metal(s,depth,accent){
   const radius=s[2];if(radius>W+H)return;
   const next=spine(depth+.1);
   const count=24;
   for(let j=0;j<count;j++){
     const a=j*tau/count+.009+depth*.005,b=a+tau/count-.018;
     const rim=[...circle(s,1,a,b,4),...circle(s,.91,b,a,4)];
     const n=Math.round(23+19*cos(a+1.4));
     path([...circle(s,.91,a,b,4),...circle(next,.91,b,a,4)],'#031017','#1e3540',.5);
     path(rim,'rgb('+n+','+(n+11)+','+(n+20)+')','#426270',.55);
     if(j%3===0)path(circle(s,.954,a+.032,b-.032,4),null,accent,max(.8,radius*.011));
     else if(radius>90)dot(radial(s,(a+b)/2,.953),radius*.009,'#02090e');
   }
   path(circle(s,.909),null,accent+'a5',max(.6,radius*.0035));
 }
 function tunnel(at){
   const copper=at<1.6;
   c.fillStyle='#01050b';c.fillRect(0,0,W,H);
   const van=spine(23);
   glow(van[0],van[1],F*.84,ink,.33);
   glow(van[0],van[1],F*.13,ink,.85);
   const step=.28,levels=[];
   for(let j=0;j<77;j++)levels.push(spine(.29+step*j));
   // Dark jacket panels and longitudinal seams.
   for(let i=0;i<48;i++){
     const a=tau*i/48;
     const edge=levels.map((s,j)=>radial(s,a+.07*(Z+step*j)));
     path(edge,null,i%3?'#142733':'#28485b',i%3?.55:1.3);
   }
   c.globalCompositeOperation='lighter';
   // Four twisted pairs give way to parallel optical bundles.
   const pairColours=['#ff9538','#78b6ff','#67deb1','#ee8752'];
   for(let i=0;i<(copper?8:16);i++){
     const track=[];
     for(let j=0;j<levels.length;j++){
       const q=Z+.29+j*step;
       const twist=q*2.4+(i%2)*Math.PI;
       const a=copper?Math.floor(i/2)*tau/4+.32*q+.15*cos(twist):i*tau/16+q*.11;
       track.push(radial(levels[j],a,copper?.945+.09*sin(twist):.94+.025*sin(i*4)));
     }
     const colour=copper?pairColours[i>>1]:ink;
     for(let j=track.length-1;j>0;){
       const next=max(0,j-(j>20?16:j>6?4:1));
       const size=levels[j][2]*(copper?.061:.028);
       const grad=copper?(i%2?'#d3dfea':'#000000'):colour;
       const part=track.slice(next,j+1);j=next;
       path(part,null,colour+'16',size*1.7);
       path(part,null,(copper&&i%2?grad:colour)+'62',size*.62);
       path(part,null,colour+'b0',max(.45,size*.11));
     }
   }
   for(let i=0;i<170;i++){
     const z=.45+((i*3.473+500-Z-T*(.55+i%5*.35))%16+16)%16;
     const a=i*2.399+z*.09,r=.58+.38*abs(sin(i*148));
     const p=radial(spine(z),a,r);
     if(p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;
     const len=.012+.35*motion;
     path([p,radial(spine(z+len),a,r)],null,i%7?ink+'9a':'#e4ffff',min(3,4/z));
   }
   c.globalCompositeOperation='source-over';
   for(let j=7;j>=0;j--){
     const d=(j+1)*3-Z%3;
     if(d>.28)metal(spine(d),d,ink);
   }
   const centre=spine(20);
   glow(centre[0],centre[1],F*.145,ink,.67);
   glow(centre[0],centre[1],F*.037,'#f5ffff',.95);
 }
 // Local 3D coordinates for the devices. Faces are painted far to near.
 function model(cx,cy,unit,yaw=-.43,pitch=.36){
   const project=([x,y,z])=>{
     const a=x*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-x*sin(yaw);
     const k=unit*6/(6+b*cos(pitch)+y*sin(pitch));
     return [cx+a*k,cy+(y*cos(pitch)-b*sin(pitch))*k];
   };
   function line(points,col,width=1){path(points.map(project),null,col,width)}
   function box(x,y,z,w,h,d,top='#3b5668',face='#0a1b28',edge='#6590a4'){
     const pts=[];
     for(let j=0;j<8;j++)pts.push(project([x+(j&1?.5:-.5)*w,y+(j&2?.5:-.5)*h,z+(j&4?.5:-.5)*d]));
     const quad=(indices,fill)=>{
       const corners=indices.map(i=>pts[i]);
       if(fill.length===7){
         const gradient=c.createLinearGradient(...corners[0],...corners[2]);
         gradient.addColorStop(0,fill);gradient.addColorStop(.4,fill);
         gradient.addColorStop(.51,fill+'cc');gradient.addColorStop(1,'#071621');
         fill=gradient;
       }
       path(corners,fill,edge,max(.6,unit*.004));
     };
     quad(yaw<0?[4,0,2,6]:[1,5,7,3],'#0c202e');
     quad(pitch>0?[4,5,1,0]:[2,3,7,6],top);
     quad([0,1,3,2],face);
   }
   return {project,box,line};
 }
 function rack(x,y,s,count){
   const m=model(x,y,s,-.34,.38);
   for(let j=0;j<count;j++){
     const a=-j*.36;
     m.box(0,a,0,1.85,.32,.94);
     for(let k=0;k<8;k++){
       const b=-.73+k*.207;
       m.box(b,a,-.49,.155,.155,.04,'#102639','#000910','#567788');
       const p=m.project([b+.046,a-.073,-.53]);
       dot(p,s*.013,k%3?'#79ffdb':ink);
       if(sin(T*6+k*2+j)>.2)glow(...p,s*.09,ink,.62);
     }
   }
   for(let j=0;j<8;j++)m.line([[-.5+j*.126,-.165-(count-1)*.36,-.19],[-.5+j*.126,-.165-(count-1)*.36,.19]],'#091823',s*.028);
 }
 function pad(x,y,s){
   const m=model(x,y,s,0,.32);
   for(let j=0;j<5;j++){
     const pts=[];for(let k=0;k<=60;k++)pts.push(m.project([cos(k*tau/60),.22-j*.055,sin(k*tau/60)]));
     path(pts,j===4?'#0d202a':'#13242f',j===2?ink:'#577483',1.5);
   }
   const rim=[];for(let j=0;j<=60;j++)rim.push(m.project([.78*cos(j*tau/60),-.03,.78*sin(j*tau/60)]));
   path(rim,ink+'25',ink,2);
   glow(x,y,s*.83,ink,.25);
 }
 function packet(x,y,s,turn,carry,bank,reaction){
   c.save();
   c.translate(x,y);c.rotate(bank*carry);
   const m=model(0,0,s,turn,.33-.16*carry);
   const {project:p}=m;
   glow(0,0,s*3,ink,.28);
   // The wrist contacts and cargo share the same 3D frame, even while banking.
   function limb(a,b,r){
     const u=p(a),v=p(b);
     c.lineCap='round';
     for(const [width,col] of [[1,'#030912'],[.82,'#596e80'],[.58,'#132430'],[.11,'#85ebff']])
       path([u,v],null,col,r*s*width);
   }
   function joint(pt,r){
     const xy=p(pt);
     for(const [size,col] of [[1,'#071522'],[.88,'#839aa6'],[.76,'#142834'],[.57,'#5ddbea'],[.43,'#04101a']])
       dot(xy,r*s*size,col);
   }
   const reach=(1-carry)*.46;
   if(carry>0){
     c.save();c.globalAlpha=carry;
     for(const side of [-1,1]){
       const elbow=[side*(1.13+reach),-.68-reach,.22];
       const shoulder=[side*.69,-1.24-reach,.08];
       const wrist=[side*(.83+reach),-.06,-.23];
       limb(shoulder,elbow,.23);limb(elbow,wrist,.19);
       joint(elbow,.145);
       const jet=p([side*.76,-1.02-reach,.39]);
       glow(...jet,s*.44,'#36eaff',.78);
       path([jet,[jet[0]+side*s*.54,jet[1]+s*(.92+.08*sin(T*26))]],null,'#68f8ff80',s*.045);
     }
     c.restore();
   }
   for(let j=0;j<3;j++){
     const b=1-j*.18;
     m.box(0,0,0,b*1.45,b*.82,b*1.02,ink+'45',ink+'28',j===0?'#eaffff':ink);
   }
   for(let k=0;k<6;k++)for(let j=0;j<3;j++)dot(m.project([-.52+k*.2,-.19+j*.19,-.54]),max(1,s*.023),(j+k+Math.floor(T*3))%3?'#ffffff':ink);
   if(carry>0){
     c.globalAlpha=carry;
     for(const side of [-1,1]){
       const wrist=[side*(.83+reach),-.06,-.23];
       for(const y of [-.22,.15]){
         const knuckle=[side*(.795+reach),y,-.58];
         limb(wrist,knuckle,.13);
         limb(knuckle,[side*(.56+reach),y,-.58],.12);
       }
       joint(wrist,.13);
     }
     const headY=-1.27-reach+.045*sin(T*4);
     const centre=p([0,headY,0]);
     c.translate(...centre);c.rotate(-bank*.48+.048*sin(T*3)+(reaction?.tilt||0));
     c.scale(s*(1-.22*abs(turn)),s);
     function shell(x,y,w,h,r,fill,stroke){
       c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
       if(stroke){c.lineWidth=.024;c.strokeStyle=stroke;c.stroke()}
     }
     const alloy=c.createLinearGradient(0,-.54,0,.54);
     ['#e2ffff','#60788d','#273b49','#050d18','#0b1c29','#547484'].forEach((col,j)=>alloy.addColorStop(j/5,col));
     shell(-.95,-.51,1.9,1.02,.44,alloy,'#0b1521');
     for(const side of [-1,1]){
       c.save();c.translate(.89*side,.025);c.scale(.55,1);
       for(const [r,col] of [[.29,alloy],[.23,'#091018'],[.18,'#54dff8'],[.13,'#081927']])dot([0,0],r,col);
       c.restore();
     }
     c.translate(-turn*.24,0);
     shell(-.79,-.395,1.58,.79,.34,'#01090f','#729aaf');
     shell(-.61,-.33,1.15,.035,.017,'#a4edff55');
     const blink=reaction?reaction.blink:1-.93*pow(max(0,cos(T*2.2)),120);
     const gaze=reaction?reaction.gaze:bank*.65+.055*sin(T*3);
     for(const side of [-1,1]){
       const x=side*.26+gaze;
       const eye=blink*(1+side*.38*(reaction?.puzzle||0));
       glow(x,0,.35,'#00ffff',.49*eye);
       shell(x-.086,-.17*eye,.172,.34*eye,.086,'#91ffff','#37faff');
     }
   }
   c.restore();
 }
 const firewall=document.querySelector('#security'),deck=firewall.querySelector('.art');
 const glassPanels=[];
 let deniedAt=null;
 function trace(deny){
   deniedAt=deny?performance.now()/1000:null;
   firewall.classList.toggle('courier',deny);
 }
 const beamY=v=>.61-(v-.13)*.15/.84;
 const courierSize=(w,h)=>min(w/1.78,h)*(mobile?.072:.0792);
 // Draw the near half of the glass over the incoming side of the courier.
 function glassPass(m,strength){
   const face=(a,b)=>[[a,-.48],[b,-.48],[b,.48],[a,.48]].map(([x,y])=>m.project([x,y,-.018]));
   c.save();
   c.globalAlpha=strength;
   const sheen=c.createLinearGradient(...m.project([-.26,0,-.018]),...m.project([.04,0,-.018]));
   sheen.addColorStop(0,'#fe757535');
   sheen.addColorStop(.78,'#ff87875c');
   sheen.addColorStop(.87,'#fff4e794');
   sheen.addColorStop(1,'#ff888800');
   path(face(-.26,.04),sheen);
   for(let j=-4;j<=4;j++)m.line([[-.25,j*.1,-.02],[0,j*.1,-.02]],'#ffdede88',1);
   m.line([[-.26,-.48,-.018],[-.26,.48,-.018]],'#ffbbbb',1.3);
   c.restore();
 }
 function rebound(elapsed,homeX,homeSize){
   // Two attempts against the same rule. The packet never crosses the deny gate.
   const t=elapsed,first=1.55,retry=4.35;
   const ramp=(start,duration)=>smooth((t-start)/duration);
   const bell=(centre,width)=>Math.exp(-(((t-centre)/width)**2));
   const show=ramp(.05,.45)*(1-ramp(5.3,.46));
   const puzzle=ramp(1.93,.38)*(1-ramp(3.35,.34));
   const recoil=bell(first+.09,.13)+bell(retry+.08,.12);
   const w=deck.offsetWidth,h=deck.offsetHeight;
   const s=courierSize(w,h);
   const gate=deck.offsetLeft+w*.79;
   const contact=gate-s*.91;
   const bounce=t<retry?first:retry;
   const dt=max(0,t-bounce);
   const approach=t<first?pow(clamp((t-.22)/(first-.22)),1.38):1;
   const backoff=(1-Math.exp(-dt*6))*(1+.28*sin(dt*9)*Math.exp(-dt*1.8));
   const runup=t<retry?1+.33*ramp(3.47,.36)-1.33*pow(clamp((t-3.83)/.52),2):1;
   const returnHome=ramp(4.97,.93);
   const px=homeX+((contact-homeX)*approach-(contact-deck.offsetLeft-w*.565)*backoff*runup)*(1-returnHome);
   const py=deck.offsetTop+h*beamY((px-deck.offsetLeft)/w)-s*(.19*recoil+.06*puzzle);
   const pose={
     tilt:.34*puzzle-.35*recoil+.15*bell(3.8,.2),
     gaze:.16-.32*bell(2.62,.25)-.14*bell(2.95,.22),
     blink:1-.92*max(bell(first+.05,.085),bell(retry+.05,.09),bell(2.34,.06),bell(2.55,.06)),
     puzzle
   };
   packet(px,py,homeSize+(s-homeSize)*show,-.29+.27*puzzle,show,.13-.42*recoil-.16*puzzle,pose);
   for(const {m,cx} of glassPanels)glassPass(m,smooth(1-abs(px-cx)/(1.8*s)));
   if(puzzle>0){
     c.save();c.globalAlpha=puzzle;
     c.translate(px-s*1.28,py-s*(1.59+.34*puzzle));c.rotate(-.17);
     c.font='bold '+s*.85+'px Arial';c.textAlign='center';
     c.shadowColor='#ffba56';c.shadowBlur=12;c.fillStyle='#ffdf97';c.fillText('?',0,0);c.restore();
   }
   if(t>=first&&dt<.4){
     const f=dt/.4;
     c.save();c.globalAlpha=(1-f)**2;
     const y=deck.offsetTop+h*beamY(.79);
     glow(gate,y,s*1.5,'#ff7666');
     for(let k=0;k<11;k++){
       const angle=k*2.4,dx=cos(angle),dy=sin(angle),r=s*(.13+f*(1.1+k%3*.32));
       path([[gate+dx*r*.55,y+dy*r*.55],[gate+dx*r,y+dy*r]],null,'#fff4b7',s*.036);
     }
     c.restore();
   }
 }
 function station(i,travel){
   const art=document.querySelectorAll('section .art')[i];
   const w=art.offsetWidth,h=art.offsetHeight;
   const ox=art.offsetLeft,oy=art.offsetTop;
   const x=v=>ox+v*w,y=v=>oy+v*h;
   const U=min(w/1.78,h);
   const sway=.08*sin(T*.68)+travel*.45;
   if(i===0){
     const a=W*(mobile?.55:.742),b=H*(mobile?.746:.51),s=min(W*(mobile?.255:.142),H*.25);
     const m=model(a,b,s,-.54+sway,.31);
     // An illuminated eight-contact modular plug with a cutaway cable jacket.
     for(let k=0;k<8;k++){
       const fibre=['#ff934a','#ffe4c9','#77e49d','#a7cfff','#428bff','#e3ffcf','#eba071','#bd6e47'][k];
       const pts=[];for(let j=0;j<62;j++){
         const t=j/30;
         pts.push(m.project([(k-3.5)*.18*(1-.65*t)+.45*t*t,.08-t*t*.94+.1*sin(20*t+k)*t,1+4*t]));
       }
       path(pts,null,fibre+'a0',s*.043);
     }
     m.box(0,0,1.05,1.58,1.06,.47,'#447281','#142837','#79a8bc');
     m.box(0,0,0,1.68,1.08,1.84,'#bdeeff75','#184258bb','#acffff');
     for(let j=0;j<8;j++){
       const u=(j-3.5)*.19;
       m.box(u,-.56,-.27,.105,.047,1.22,'#ffcd76','#b07735','#ffe9a7');
       m.box(u,-.33,-.94,.105,.41,.08,'#ffe2a4','#e8a64f','#fff1bf');
       m.line([[u,-.11,-.97],[u,.21,-.97]],'#87e9fb',1.6);
     }
     m.box(0,.56,-.17,.64,.16,1.34,'#8edce887','#25566f','#a1edfa');
     m.box(0,.72,.18,.51,.17,1.04,'#5c91a5','#15384a','#8fd8e4');
   }else if(i===1){
     const a=x(.72),b=y(.61),s=U*.205;
     pad(a,b,s*1.17);
     for(let j=0;j<19;j++){
       const points=[],r=s*(1-j*.043);
       for(let k=0;k<=62;k++){
         const t=-1.05+5.60*k/62;
         points.push([a+r*.69*cos(t)+.08*s*sin(3*t+j*.14),b-s*1.15-r*sin(t)+.12*s*sin(t*2)]);
       }
       path(points,null,j%3?'#52fcff':'#e2ffff',max(1,s*.011));
     }
   }else if(i===2){
     const ps=[[.208,.675],[.42,.6],[.625,.535],[.86,.45]].map(([a,b])=>[x(a),y(b)]);
     path(ps,null,ink+'44',9);path(ps,null,ink,2);
     for(const [a,b] of ps)pad(a,b,U*.075);
   }else if(i===3){
     const pts=[[x(.46),y(.34)],[x(.81),y(.29)],[x(.74),y(.61)]];
     path([...pts,pts[0]],null,ink+'55',7);path([...pts,pts[0]],null,ink,1.6);
     rack(...pts[0],U*.16,1);rack(...pts[1],U*.14,1);pad(...pts[2],U*.12);
     for(let j=1;j<4;j++){
       const wave=[];for(let k=0;k<=25;k++){const a=k*.062-.77;wave.push([x(.74)+sin(a)*U*.036*j,y(.61)-cos(a)*U*.036*j])}
       path(wave,null,ink,2);
     }
   }else if(i===4){
     const colour=document.querySelector('#security.block')?'#ff6869':'#53ffbe';
     path([[x(.13),y(.61)],[x(.97),y(.46)]],null,colour,2);
     for(const [n,v] of [.48,.65,.79].entries()){
       const m=model(x(v),y(beamY(v)),U*.32,.48+sway,.13);
       m.box(0,0,0,.52,.96,.035,colour+'aa',colour+'25',colour);
       for(let j=0;j<9;j++)m.line([[-.25,-.4+j*.1,-.02],[.25,-.4+j*.1,-.02]],colour+'45',1);
       if(deniedAt!==null&&n<2)glassPanels.push({m,cx:x(v)});
       if(n===2&&colour!=='#ff6869')m.line([[-.12,0,-.04],[-.03,.1,-.04],[.15,-.14,-.04]],colour,3);
     }
   }else if(i===5){
     const a=x(.7),b=y(.56),s=U*.26;
     const m=model(a,b,s,-.76+sway,.42);
     m.box(0,0,0,1.45,.23,1.45,'#224663','#091726','#95bbde');
     for(let j=0;j<16;j++){
       const u=(j-7.5)*.086;
       m.box(u,0,-.75,.04,.16,.1,ink,'#91b8ce',ink);
       m.box(-.75,0,u,.1,.16,.04,ink,'#729aae',ink);
     }
     m.box(0,-.16,0,.94,.08,.94,'#131b32','#332658',ink);
     const cloud=[];
     for(let j=0;j<64;j++){
       const r=.24+.6*abs(sin(j*47)),a=j*2.4+T*.22;
       const p=m.project([r*cos(a),-.43-(j%13)/12,r*sin(a)]);
       for(const q of cloud)if(Math.hypot(p[0]-q[0],p[1]-q[1])<s*.31)path([p,q],null,ink+'58',.8);
       dot(p,1.8,j%3?ink:'#fff');cloud.push(p);
     }
   }else if(i===6){
     const a=x(.74),b=y(.66),s=U*.29;
     rack(a,b,s,1);
     const m=model(a,b-s*.95,s,.25+sway,.11);
     m.box(0,0,0,1.04,1.29,.035,ink,ink+'30',ink);
     for(let k=0;k<6;k++)m.line([[-.39,-.44+.12*k,-.03],[k%2?.15:.31,-.44+.12*k,-.03]],'#bbfaff',1.4);
     m.line([[.06,.32,-.04],[.17,.43,-.04],[.39,.2,-.04]],ink,4);
   }else{
     const b=y(.66);
     path([[x(.14),b],[x(.86),b]],null,ink+'44',13);path([[x(.14),b],[x(.86),b]],null,ink,2);
     for(const a of [.18,.82])rack(x(a),b,U*.23,2);
   }
 }
 const anchors=[[.55,.65],[.48,.69],[.51,.566],[.56,.50],[.30,.57],[.435,.47],[.45,.76],[.5,.66]];
 function draw(at,time,speed,quiet){
   T=time;motion=speed;
   const i=Math.round(at),fraction=at-i,d=abs(fraction),travel=smooth(d/.4);
   if(deniedAt!==null&&(quiet||abs(at-4)>.05||time-deniedAt>=5.9))trace(false);
   const centre=mobile?[.5,.72]:[[.75,.46],[.72,.41],[.68,.53],[.68,.47],[.66,.51],[.69,.44],[.74,.46],[.5,.66]][i];
   X=W*(centre[0]*(1-travel)+.5*travel);
   Y=H*(centre[1]*(1-travel)+.49*travel);
   Z=at*24+.14*sin(time*.45);
   const prev=Math.floor(at),next=min(7,prev+1),mix=smooth(at-prev);
   ink='#'+[1,3,5].map(p=>{
     const channel=j=>parseInt(colours[j].slice(p,p+2),16);
     return Math.round(channel(prev)*(1-mix)+channel(next)*mix).toString(16).padStart(2,'0');
   }).join('');
   c.globalAlpha=1;
   if(i===4&&document.querySelector('#security.block'))ink='#ff747a';
   tunnel(at);
   const darkness=1-smooth(d/.285);
   c.fillStyle='rgba(0,5,10,'+darkness*.57+')';c.fillRect(0,0,W,H);
   const shade=mobile?c.createLinearGradient(0,0,0,H):i===7?c.createLinearGradient(0,0,0,H):c.createLinearGradient(0,0,W,0);
   shade.addColorStop(0,'#01050afb');shade.addColorStop(mobile?.41:.32,'#01050ae6');shade.addColorStop(mobile?.69:.66,'#00000000');
   c.globalAlpha=darkness;c.fillStyle=shade;c.fillRect(0,0,W,H);c.globalAlpha=1;
   glassPanels.length=0;
   if(d<.245){
     c.save();c.globalAlpha=1-smooth(d/.245);
     const scale=1+fraction*(fraction>0?5:3);
     c.translate(X,Y);c.scale(scale,scale);c.translate(-X,-Y);
     station(i,fraction);c.restore();
   }
   const mixed=smooth(d/.29),[ax,ay]=anchors[i];
   const startX=i===4?deck.offsetLeft+deck.offsetWidth*.30:W*(mobile?.5:ax);
   const startY=i===4?deck.offsetTop+deck.offsetHeight*beamY(.30):H*(mobile?(i===5?.692:.795):ay)+sin(time*1.7)*H*.006;
   const px=startX*(1-mixed)+W*(.5+.052*sin(at*tau))*mixed;
   const py=startY*(1-mixed)+H*(.59+.03*cos(at*tau))*mixed;
   const size=min(W,H)*(.051+.073*mixed);
   const trail=mobile?.27:.42;
   c.save();
   if(!mobile&&i!==2&&i!==7)c.globalAlpha=1-darkness*.87;
   if(mobile&&i===5)c.globalAlpha=1-darkness;
   for(let j=-2;deniedAt===null&&j<=2;j++){
     const pts=[];
     for(let k=0;k<=30;k++){
       const t=k/30;
       pts.push([px-W*trail*t*(1-mixed)+mixed*(px-W*.51)*t*7,py+t*(H*(.15+.36*mixed)+j*6)+sin(t*6+T)*t*10]);
     }
     path(pts,null,ink+(j?'56':'ef'),j?1:2);
   }
   c.restore();
   const carry=smooth((d-.105)/.105);
   if(deniedAt!==null)rebound(max(0,time-deniedAt),px,size);
   else packet(px,py,size,(-.52+.17*sin(time+at*4))*(1-carry)+.29*sin(at*tau+.8),carry,.21*cos(at*tau));
   const a=min(6,Math.floor(at)),opacity=smooth((d-.19)/.16);
   hud.style.opacity=opacity;
   if(opacity){
     const label=tasks[a][0]+'  →  '+tasks[a+1][0]+'\n'+links[a][0]+'G  /  '+links[a][1];
     if(hud.textContent!==label)hud.textContent=label;
   }
 }
 return {resize,draw,trace};
}
