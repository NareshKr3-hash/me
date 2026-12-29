'use strict';
const $ = s => document.querySelector(s);
const chapters = [...document.querySelectorAll('section')];
// Keep snap points in normal flow, independent of the moving scene.
const scenes=chapters.map(section=>{
 const layer=document.createElement('div');
 layer.className='scene';
 layer.append(...section.children);
 section.append(layer);
 return layer;
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const number = i => '0' + (i+1);
let active = -1;
function go(i){
  const section = chapters[i];
  if(section) section.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
}
function button(parent,label,action){
  const b=document.createElement('button');
  b.textContent=label;
  b.onclick=action;
  $(parent).append(b);
  return b;
}
function select(parent,index){
  [...$(parent).children].forEach((item,i)=>item.setAttribute('aria-pressed',i===index));
}
const stops=chapters.map((s,i)=>{
  const link=document.createElement('a');
  link.href='#'+s.id;
  link.title=number(i)+' · '+s.ariaLabel;
  link.setAttribute('aria-label',link.title);
  $('#rail').append(link);
  return link;
});
$('#next').onclick=()=>go((active+1)%8);
const details=$('#details');
const terminal=$('#console');
for(const d of [details,terminal]){
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{
    if(e.target===d && !d.matches(':hover')) d.close();
  };
}
function show(category,title,rows,url){
  $('#category').textContent=category;
  $('#title').textContent=title;
  const info=$('#info');
  info.replaceChildren();
  for(const [head,text] of rows){
    const h=document.createElement('h3'),p=document.createElement('p');
    h.textContent=head;
    p.textContent=text;
    info.append(h,p);
  }
  if(url){
    const a=document.createElement('a');
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    a.className='link';a.textContent='Visit '+title+' ↗';
    info.append(a);
  }
  details.showModal();
  details.scrollTop=0;
}
const jobs=[
 ['2018 · Concentrix','Customer Technical Support','I helped customers troubleshoot Windows and Microsoft Office.'],
 ['2018 · Concentrix','Microsoft Community Moderator','I researched Windows issues for the global support community.'],
 ['2019 · Concentrix','Senior Escalation Engineer','I investigated complex Windows support cases.'],
 ['2020 · Concentrix','Service Desk Specialist','I worked with the Outlook team to investigate why emails failed to reach recipients’ inboxes.'],
 ['2021 · OSBIndia','Technical Support Engineer','I managed Active Directory accounts, helped users resolve network issues and tracked incidents in ServiceNow.'],
 ['2023 · OSBIndia','Subject Matter Expert','I worked on hybrid Active Directory and Microsoft 365 migrations, trained new hires and coached support teams.'],
 ['2024 – present · OSBIndia','Network Engineer','I manage network changes and troubleshoot major incidents. I’ve enabled wireless roaming, mapped Wi-Fi coverage and upgraded firewalls. I’ve also received recognition from management for identifying DNS resolution delays.']
];
$('#timeline').onclick=()=>show('03 / Career','Full timeline',jobs.map(([when,job,desc])=>[job,when+' — '+desc]));
[0,4,5,6].forEach((j,i)=>{
 const [when,job,desc]=jobs[j];
 const b=button('#hops','',()=>show(when,job,[['My role',desc]]));
 b.innerHTML='<b>'+when.slice(0,4)+'<em>　/　'+when.split(' · ')[1]+'</em></b><span>'+(j?job:'Technical Support')+'</span>';
 b.ariaLabel=when+' '+job;
 b.style.cssText='--x:'+ [20.8,42,62.5,86][i]+'%;--y:'+ [44,51,57,65][i]+'%';
});
const skills=[
 ['Switching','I configure VLANs, access ports and trunks on Cisco and Aruba switches. I use MAC tables and interface counters to isolate faults and troubleshoot STP and EtherChannel issues.'],
 ['Firewall','I manage Palo Alto security policies in Panorama and renew firewall certificates. I trace blocked connections using Palo Alto and Azure Firewall logs and Cisco ASA packet-tracer.'],
 ['Wireless','I configure access points and RF profiles on Cisco wireless LAN controllers. I use heat maps and signal readings to assess coverage and improve roaming between access points.'],
 ['Routing & WAN','I configure and troubleshoot OSPF, BGP and MPLS. When an SD-WAN link has connectivity issues, I check routing tables and use ping and traceroute to investigate latency and packet loss.'],
 ['Network monitoring','I monitor WAN links and bandwidth in PRTG, trace paths in IP Fabric and investigate website outages in Pingdom. I coordinate with ISPs when links go down.'],
 ['Voice & contact centres','I work with Five9 and Cisco Unified Communications Manager (CUCM). I create and schedule call queues, maintain interactive voice response (IVR) settings and manage extensions.'],
 ['Identity & access','I trace device MAC addresses in Cisco ISE RADIUS logs to find out why authentication failed. I also work with 802.1X, MAB and endpoint groups.'],
 ['DNS, DHCP & IPAM','I use Infoblox to manage reservations, review leases and diagnose DNS and IP allocation issues.'],
 ['Data centre','I monitor spine-leaf fabrics in Cisco Nexus Dashboard and NDFC. I also help with cabling, failover tests and disaster recovery exercises.'],
 ['Remote access','I investigate GlobalProtect, Citrix and AVD connectivity using firewall logs and check access to Forcepoint proxy services.'],
 ['Operations','I provide on-call support for P1 and P2 incidents and investigate their root causes. I plan rollbacks and check connectivity before and after network changes.']
];
function node(i){
 select('#nodes',i);
 $('#skill').innerHTML='<h3>'+skills[i][0]+'</h3><p>'+skills[i][1]+'</p>';
}
skills.slice(0,3).forEach(([name],i)=>button('#nodes',name,()=>node(i)));
node(2);
$('#more').onclick=()=>show('04 / Network','Network operations',skills);
$('#learning').onclick=()=>show('07 / Credentials','Continuous learning',[
 ['Security labs','I practise cybersecurity skills in labs on Hack The Box, TryHackMe and TCM Security Academy.'],
 ['Independent study','I’m preparing for CCNP Enterprise. I’ve also studied CCNA topics, Palo Alto firewalls and F5 load balancing independently.'],
 ['Other credentials','C++ Certificate and NCC C Certificate.']
]);
const projects=[
 ['Anaya AI','AI language model · 1B parameters','Anaya is an AI language model I’m developing locally. She can follow a conversation, apply corrections and answer questions about relationships and sequences. She can also use calculation tools to solve arithmetic word problems.','AI research',null,
   ['Model sizes','Anaya’s current release has approximately 1 billion parameters. I am also working with two smaller models, one with 360 million parameters and the other with 651 million. I’m testing how changes in training affect each model’s reasoning and memory.']],
 ['Neti-Verse','Browser-based network simulator','I built Neti-Verse so you can configure simulated routers and switches, then trace packets hop by hop to see where they’re forwarded or dropped. It includes labs on VLANs, routing and failover, plus practice exams for CCNA and CCNP ENCOR.','Networking','https://neti-verse.buzz/'],
 ['Sniffra','Coming soon'],
 ['Windows Flash','PC cleaner for Windows 10 and 11','I built Windows Flash to help people clean up their PCs. The project site includes the utility and practical guides for troubleshooting slow Windows systems.','Windows utility','https://nareshkr3-hash.github.io/Windows-Flash/'],
 ['SkimMail','Visual inbox management','I built SkimMail to show which senders’ messages take up the most space in Gmail. You can use the interactive map to organise messages in groups. The full Windows edition also lets you read and reply to emails.','Windows app','https://nareshkr3-hash.github.io/SkimMail/']
];
function project(i){
 select('#products',i);
 const [name,subtitle,desc,status,url,extra]=projects[i];
 $('#chip').style.filter='hue-rotate('+[0,-40,65,162,-96][i]+'deg)';
 $('#summary').innerHTML='<h3>'+name+'</h3><p>'+subtitle+'</p>';
 const visit=$('#visit'), explore=$('#explore');
 visit.hidden=!url;
 if(url) visit.href=url;
 else visit.removeAttribute('href');
 visit.textContent=url?'Visit '+name+' ↗':'';
 explore.hidden=!desc;
 explore.textContent=extra?'Capabilities & model sizes':'Project details';
 explore.onclick=desc?()=>show('06 / '+status,name,extra?[[subtitle,desc],extra]:[[subtitle,desc]],url):null;
}
projects.forEach(([name,subtitle,desc],i)=>{
 const item=button('#products',name,()=>project(i));
 if(!desc){
   const note=document.createElement('span');
   note.textContent=subtitle;
   item.append(note);
 }
});
project(0);

let blocked=false, timer;
function inspect(){
 clearTimeout(timer);
 $('#security').classList.toggle('block',blocked);
 $('#scenario').textContent=blocked?'Simulate allow':'Simulate block';
 $('#checks span:last-child').textContent=blocked?'Deny':'Allow';
 const result=$('#decision'),pulse=$('#pulse');
 result.textContent='Demo · Checking the matching policy…';
 pulse.getAnimations().forEach(a=>a.cancel());
 const duration=reduced.matches?0:1550;
 if(duration) pulse.animate([{left:'30%',top:'57%',opacity:1},{left:'65%',top:'53%',opacity:1,offset:.65},{left:blocked?'77%':'96%',top:blocked?'52%':'45%',opacity:0}],duration);
 timer=setTimeout(()=>{
 result.textContent=blocked?'Demo · Denied. I check the VPN source IP, destination and matched rule in the traffic log.':'Demo · Allowed. If access still fails, I check DNS and the route to the destination.';
 },duration);
}
$('#replay').onclick=inspect;
$('#scenario').onclick=()=>{blocked=!blocked;inspect()};

const commands=new Map([['whoami',1],['traceroute career',2],['show experience',2],['show interfaces',3],['show security',4],['show projects',5],['show certifications',6],['ping naresh',7],['home',0]]);
const help=[...commands.keys(),'clear','exit'].join('   ·   ');
const log=$('#log'),input=$('#command'),historyLines=[];
let cursor=0;
$('#term').onclick=()=>{
 log.textContent='Portfolio navigation only. Type help for commands.\n\n'+help;
 input.value='';terminal.showModal();input.focus();
};
input.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 cursor=Math.min(historyLines.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)));
 input.value=historyLines[cursor]||'';
};
$('form').onsubmit=e=>{
 e.preventDefault();
 const cmd=input.value.toLowerCase().trim().replace(/\s+/g,' ');
 input.value='';
 if(!cmd)return;
 historyLines.push(cmd);cursor=historyLines.length;
 if(cmd==='exit'||commands.has(cmd)){
   terminal.close();
   if(commands.has(cmd))go(commands.get(cmd));
 }else{
   log.textContent=cmd==='clear'?'':log.textContent+'\n\n$ '+cmd+'\n'+(cmd==='help'?help:'Unknown command. Type help.');
   log.scrollTop=log.scrollHeight;
 }
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]'))return;
 if(e.key==='`'){e.preventDefault();$('#term').click();return}
 const keys={ArrowDown:active+1,ArrowRight:active+1,PageDown:active+1,ArrowUp:active-1,ArrowLeft:active-1,PageUp:active-1,Home:0,End:7};
 if(Object.hasOwn(keys,e.key)){e.preventDefault();go(keys[e.key])}
});

// Project a curved fibre tunnel through a moving camera. Depth follows scroll
// position, so the same path can be traversed in either direction.
const canvas=$('canvas'),ctx=canvas.getContext('2d');
function flight(t,chapter){
 const w=canvas.width,h=canvas.height,pi=Math.PI;
 ctx.clearRect(0,0,w,h);
 if(t<.02||t>.98||reduced.matches)return;
 const fade=Math.sin(pi*t)**2;
 ctx.fillStyle='rgba(0,5,10,'+(.95*fade)+')';
 ctx.fillRect(0,0,w,h);
 const bend=Math.sin(t*pi*2)*w*.28;
 const color=chapter===4||chapter===5?'159,131,255':'0,237,255';
 const project=(theta,r,z)=>{
   const k=h/(z+.1);
   return [w*.5+bend*(1-1/(1+z))+Math.cos(theta)*r*k,h*.53+Math.sin(theta)*r*k+.12*h*Math.cos(z+t*4)];
 };
 for(let i=0;i<68;i++){
   let theta=2*pi*i/68+.5*t;
   ctx.beginPath();
   for(let j=0;j<=55;j++){
     const z=j*.16;
     ctx.lineTo(...project(theta+.12*z,.32+.08*Math.sin(i*25),z));
   }
   ctx.strokeStyle='rgba('+color+','+fade*(i%6?.14:.58)+')';
   ctx.lineWidth=i%6?1:2;
   ctx.stroke();
   const z=(i*1.39+10-t*9)%5;
   ctx.beginPath();
   ctx.moveTo(...project(theta+.12*z,.33,z));
   ctx.lineTo(...project(theta+.12*z,.33,z+.18));
   ctx.strokeStyle='rgba(203,255,255,'+fade+')';
   ctx.stroke();
 }
 ctx.save();
 // Each packet starts and lands at the optical path on the adjacent plates.
 const anchors=[[.515,.65],[.425,.69],[.77,.47],[.565,.49],[.30,.57],[.435,.47],[.45,.76],[.5,.63]];
 const [sx,sy]=anchors[chapter], [ex,ey]=anchors[chapter+1];
 const ease=t*t*(3-2*t);
 ctx.translate(w*((sx+(ex-sx)*ease)*(1-fade)+.5*fade),
   h*((sy+(ey-sy)*ease)*(1-fade)+.53*fade));
 ctx.rotate(.25*Math.sin(pi*2*t));
 ctx.shadowColor='cyan';ctx.shadowBlur=18;
 ctx.strokeStyle='rgba(149,255,255,'+fade+')';ctx.lineWidth=2;
 const size=Math.min(h*.065,w*.1),shift=size*.25;
 for(let i=0;i<2;i++)ctx.strokeRect(-size+i*shift,-size/2-i*shift,2*size,size);
 for(const x of [-size,size])for(const y of [-size/2,size/2]){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+shift,y-shift);ctx.stroke();
 }
 ctx.restore();
}
let queued=false;
function render(){
 queued=false;
 const height=chapters[0].getBoundingClientRect().height;
 const at=Math.max(0,Math.min(7,scrollY/height));
 const index=Math.round(at);
 if(index!==active){
   active=index;
   chapters.forEach((el,i)=>{
     el.inert=i!==index;
     if(i===index)stops[i].setAttribute('aria-current','step');
     else stops[i].removeAttribute('aria-current');
   });
   $('output').textContent=number(index)+' / 08';
   $('#next').textContent=index===7?'Back to top ↑':'Scroll ↓';
 }
 for(const [i,s] of scenes.entries()){
   const diff=at-i;
   s.style.visibility=Math.abs(diff)<1?'visible':'hidden';
   s.style.opacity=reduced.matches?1:Math.max(0,1-Math.abs(diff)*1.8);
   s.style.transform=reduced.matches?'none':'translateY('+diff*height+'px)';
 }
 flight(at%1,Math.floor(at));
}
function resize(){
 canvas.width=innerWidth;
 canvas.height=innerHeight;
 render();
}
addEventListener('scroll',()=>{
 if(!queued){queued=true;requestAnimationFrame(render)}
},{passive:true});
addEventListener('resize',resize);
reduced.addEventListener('change',resize);
resize();
