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
 {
  title:'Customer Technical Support',dates:'Mar 2018 – Sep 2018',company:'Concentrix',
  intro:'I started in frontline support, guiding customers through Windows and Office problems over the phone.',
  work:[
   ['Windows recovery','When a PC failed to start, I guided the customer through boot and repair options. I also helped install updates manually when Windows Update failed.'],
   ['Installation and activation','I resolved download, installation and licensing issues across several versions of Microsoft Office on Windows and Mac.'],
   ['Endpoint protection','I helped customers diagnose problems with Windows Firewall and Windows Defender and worked with Windows registry settings.']
  ]
 },
 {
  title:'Microsoft Community Moderator',dates:'Sep 2018 – Sep 2019',company:'Concentrix',
  intro:'I moderated Microsoft’s global Windows 10 community and researched issues reported by users and other moderators.',
  work:[
   ['Technical research','I investigated Windows 10 issues raised in community threads and turned my findings into troubleshooting steps that users could follow.'],
   ['Peer support','Other moderators brought me threads that needed deeper research. I helped them work through the technical questions and identify what to suggest next.']
  ]
 },
 {
  title:'Senior Escalation Engineer',dates:'Oct 2019 – Feb 2020',company:'Concentrix',
  intro:'I took over escalated Windows cases that the frontline team couldn’t resolve.',
  work:[
   ['Escalated incidents','I reviewed the symptoms and earlier troubleshooting, then investigated the Windows features and updates relevant to each case.'],
   ['Case ownership','I prioritised unresolved cases against their agreed timelines and kept up with Windows releases so I could adapt troubleshooting steps as features changed.']
  ]
 },
 {
  title:'Service Desk Specialist',dates:'Feb 2020 – Sep 2021',company:'Concentrix',
  intro:'On the Outlook deliverability team, I investigated why messages sent from clients’ IP addresses failed to reach recipients’ inboxes.',
  work:[
   ['Mail delivery investigations','I examined the sending IP addresses supplied by clients and worked with the Microsoft Outlook team to identify the cause of delivery failures.'],
   ['Client communication','I responded to requests within a four-hour service level agreement, explained the findings and answered follow-up questions about the affected mail flow.']
  ]
 },
 {
  title:'Technical Support Engineer',dates:'Sep 2021 – Aug 2023',company:'OSBIndia',
  intro:'I moved into enterprise IT at OSBIndia, supporting employees across account access, devices, applications and network connectivity.',
  work:[
   ['Identity and access','I managed Active Directory accounts and group policies and helped employees resolve access problems through remote support sessions.'],
   ['Incident management','I tracked incidents and service requests in ServiceNow, diagnosed hardware, software and connectivity faults, and followed escalations through to resolution.'],
   ['Endpoint support','I installed and configured systems, supported mobile devices and collaboration tools, and monitored backups and endpoint protection.'],
   ['Documentation','I wrote technical procedures for the support team and user guides for employees who needed help with new applications.']
  ]
 },
 {
  title:'Subject Matter Expert',dates:'Aug 2023 – Dec 2024',company:'OSBIndia',
  intro:'I worked on Azure and Exchange migrations and coached support engineers through the transition.',
  recognition:'Management recognised my training sessions for helping new engineers become productive sooner.',
  work:[
   ['Hybrid identity','I helped move on-premises Active Directory to a hybrid environment, drawing on my experience supporting user accounts and access policies.'],
   ['Cloud and email migrations','I coordinated transitions from on-premises infrastructure to Microsoft Azure and worked on Exchange and Microsoft 365 migrations.'],
   ['Training and service quality','I developed onboarding sessions, ran refresher training and reviewed support calls and chats weekly. I used those reviews to coach engineers on technical troubleshooting and how they explained fixes to users.']
  ]
 },
 {
  title:'Network Engineer',dates:'Dec 2024 – Present',company:'OSBIndia',
  intro:'I manage routing, switching, wireless access and firewall policies at OSBIndia. When connectivity fails, I trace the path from the user’s device to the service they need.',
  recognition:'Management recognised me on several occasions for identifying delays in DNS resolution.',
  work:[
   ['When the VPN connects but the application won’t open','I filter Palo Alto traffic logs by the user’s GlobalProtect IP address to find the matching policy and see whether it blocked the connection. I use the same approach to investigate access to Citrix and Azure Virtual Desktop.'],
   ['Firewall administration','I manage policies in Panorama and on individual Palo Alto firewalls, renew certificates annually and review threat IDs, severity and the action taken by each security profile. I also check Azure Firewall logs and use Cisco ASA packet-tracer to investigate blocked traffic.'],
   ['Wireless roaming and coverage','I enabled roaming so users could move between access points while staying connected. I created Wi-Fi heat maps to assess coverage. On Cisco wireless controllers, I configure RF profiles and check each client’s access point and signal strength.'],
   ['Routing, switching and WAN','I configure OSPF, BGP and MPLS and troubleshoot SD-WAN connectivity. On Cisco and Aruba switches, I manage VLANs and trunks and investigate STP and EtherChannel faults. I use PRTG and IP Fabric to narrow down packet loss before working with the ISP.'],
   ['Network access and addressing','I trace a device’s MAC address through Cisco ISE RADIUS logs to identify failed authentication and the policy that applied. In Infoblox, I investigate DNS and IP allocation issues, review DHCP leases and manage reservations.'],
   ['Data centres and resilience','I’ve worked on data centre cabling and configuration, office relocations, firewall upgrades, planned shutdowns, failover tests and disaster recovery exercises. I monitor spine-leaf fabric health and interface alarms in Nexus Dashboard and NDFC.'],
   ['Incident and change ownership','I provide on-call support for P1 and P2 incidents, join incident bridges and coordinate escalations with vendors. I investigate root causes, prepare implementation and rollback plans, take changes through CAB review and verify connectivity before and after each change.'],
   ['Voice and contact centres','I support Five9 and Cisco Unified Communications Manager. I create and schedule call queues, maintain interactive voice response settings and manage extensions.']
  ]
 }
];
const historyDialog=$('#history'), picker=$('#role-picker');
historyDialog.querySelector('.close').onclick=()=>historyDialog.close();
function displayRole(i){
 const job=jobs[i], article=$('#role');
 picker.value=String(i);
 select('#roles',jobs.length-1-i);
 article.replaceChildren();
 function add(tag,text,style=''){
   const el=document.createElement(tag);
   el.textContent=text;
   el.className=style;
   article.append(el);
 }
 add('small',job.company+'  /  '+job.dates);
 add('h3',job.title);
 add('p',job.intro,'intro');
 if(job.recognition)add('p',job.recognition,'recognition');
 for(const [heading,body] of job.work){
   add('h4',heading);
   add('p',body);
 }
 article.scrollTop=0;
}
function openRole(i){
 displayRole(i);
 historyDialog.showModal();
 const activeRole=$('#roles [aria-pressed=true]');
 if(activeRole.offsetWidth)activeRole.scrollIntoView({block:'nearest',behavior:'instant'});
}
for(let i=jobs.length-1;i>=0;i--){
 const {title,dates,company}=jobs[i];
 const item=button('#roles',title,()=>displayRole(i));
 const meta=document.createElement('span');
 meta.textContent=company+' · '+dates;
 item.append(meta);
 picker.add(new Option(title+' · '+dates.slice(4,8),i));
}
picker.onchange=()=>displayRole(Number(picker.value));
$('#timeline').onclick=()=>openRole(jobs.length-1);
[0,4,5,6].forEach((j,i)=>{
 const {dates,title,company}=jobs[j];
 const b=button('#hops','',()=>openRole(j));
 b.innerHTML='<b>'+dates.slice(4,8)+'<em>　/　'+company+'</em></b><span>'+(j?title:'Technical Support')+'</span>';
 b.ariaLabel=dates+' '+company+' '+title;
 b.style.cssText='--x:'+ [20.8,42,62.5,86][i]+'%;--y:'+ [44,51,57,65][i]+'%';
});
const skills=[
 ['Switching','When a device loses connectivity, I check its VLAN and trace its location using MAC tables. I then review interface errors and packet drops on Cisco or Aruba switches.'],
 ['Firewall','If a VPN user can’t reach an application, I check which Palo Alto policy matched the session. On Cisco ASA, I use packet-tracer to identify where traffic would be dropped.'],
 ['Wireless','To investigate roaming issues, I use the client’s MAC address to identify its access point on the wireless controller. I compare signal strength with Wi-Fi heat maps.']
];
const operations=[
 ['LAN switching','I configure VLANs, access ports and trunks on Cisco and Aruba switches. I compare MAC tables with ARP entries to locate endpoints and investigate Spanning Tree and EtherChannel faults.'],
 ['Routing and WAN','I configure and troubleshoot OSPF, BGP, MPLS and SD-WAN. To investigate packet loss, I compare routing tables and traceroute results with link utilisation and latency in PRTG.'],
 ['Wireless coverage','I configured roaming and created Wi-Fi heat maps to assess coverage. I manage access points and RF profiles on Cisco wireless LAN controllers and trace client associations by MAC address.'],
 ['Network access control','I configure Cisco ISE policy sets and authorisation profiles for wired and wireless access. I use RADIUS live logs to distinguish failed authentication from an unexpected authorisation decision.'],
 ['Device identity','I manage endpoint groups, guest access and certificate-based authentication. My work includes 802.1X, MAC Authentication Bypass, posture checks and TACACS+ administration.'],
 ['Firewall policy and threat prevention','I manage policies in Panorama and on individual Palo Alto firewalls. I review threat logs to identify the vulnerability signature and the action taken by the security profile. I also renew firewall certificates annually.'],
 ['Remote and application access','I investigate GlobalProtect, Citrix and Azure Virtual Desktop connectivity. I check Azure Firewall rule matches, test Cisco ASA access lists with packet-tracer and verify that clients can retrieve the Forcepoint proxy configuration.'],
 ['DNS and IP addressing','In Infoblox, I manage DHCP reservations, review leases and check address availability. I use nslookup to investigate slow DNS responses and Test-NetConnection to check whether a service is reachable.'],
 ['Monitoring and diagnostics','I trace traffic paths in IP Fabric, investigate Pingdom availability alerts and monitor WAN links in PRTG. When I need to examine individual packets, I use Wireshark.'],
 ['Data centre resilience','I monitor spine-leaf topology, interface alarms and fabric health in Nexus Dashboard and NDFC. I’ve worked on cabling, planned shutdowns, failover tests and disaster recovery exercises.'],
 ['Voice and contact centres','I configure call queues, schedules and interactive voice response menus in Five9 and manage extensions in Cisco Unified Communications Manager.'],
 ['Incidents and change management','I handle P1 and P2 incidents, coordinate with ISPs and vendor support teams, and document root causes. For planned changes, I prepare implementation and rollback plans in ServiceNow and validate connectivity before and after the work.']
];
function node(i){
 select('#nodes',i);
 $('#skill').innerHTML='<h3>'+skills[i][0]+'</h3><p>'+skills[i][1]+'</p>';
}
skills.forEach(([name],i)=>button('#nodes',name,()=>node(i)));
node(2);
$('#more').onclick=()=>show('04 / Network','Network operations',operations);
$('#learning').onclick=()=>show('07 / Credentials','Technical training',[
 ['Cisco CCNP Enterprise · In progress','I’m studying enterprise routing and switching, with a focus on OSPF, BGP and SD-WAN. These are technologies I also configure and troubleshoot at work.'],
 ['Cybersecurity','I completed Google’s Foundations of Cybersecurity course on Coursera. I continue to practise in labs on Hack The Box, TryHackMe and TCM Security Academy.'],
 ['Independent study','My self-study has covered the CCNA syllabus, Palo Alto firewall administration and F5 load balancing.'],
 ['Additional qualifications','C++ Certificate and NCC C Certificate']
]);
const projects=[
 ['Anaya AI','AI language model · 1B parameters','I’m developing Anaya, a language model that follows conversations, incorporates corrections and answers questions about relationships and sequences. She can use calculation tools to solve arithmetic word problems.','AI research',null,
   ['Model sizes','Anaya has approximately 1 billion parameters. I am also working with two smaller models of 360 million and 651 million parameters. After each training round, I repeat earlier questions and introduce new ones to test reasoning and retention.']],
 ['Neti-Verse','Browser-based network simulator','In Neti-Verse, you can configure routers and switches in a browser and follow a packet across the topology to identify where it drops. It includes labs on VLANs, routing and failover, plus practice exams for CCNA and CCNP ENCOR.','Networking','https://neti-verse.buzz/'],
 ['Sniffra','Coming soon'],
 ['Windows Flash','PC cleaner for Windows 10 and 11','Windows Flash combines a cleanup utility for Windows 10 and 11 with step-by-step guides for diagnosing slow PCs.','Windows utility','https://nareshkr3-hash.github.io/Windows-Flash/'],
 ['SkimMail','Gmail storage visualisation','SkimMail maps Gmail storage by sender so you can identify which messages occupy the most space and organise them in groups. The full Windows edition also supports reading and replying to messages.','Windows app','https://nareshkr3-hash.github.io/SkimMail/']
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
 $('#scenario').textContent=blocked?'Show allowed traffic':'Show denied traffic';
 $('#checks span:last-child').textContent=blocked?'Deny':'Allow';
 const result=$('#decision'),pulse=$('#pulse');
 result.textContent='Simulation · Matching the session to a policy…';
 pulse.getAnimations().forEach(a=>a.cancel());
 const duration=reduced.matches?0:1550;
 if(duration) pulse.animate([{left:'30%',top:'57%',opacity:1},{left:'65%',top:'53%',opacity:1,offset:.65},{left:blocked?'77%':'96%',top:blocked?'52%':'45%',opacity:0}],duration);
 timer=setTimeout(()=>{
 result.textContent=blocked?'Denied · I compare the matched rule with the access the user needs for this application.':'Allowed · The policy permits this session. I check DNS resolution and the route to the application next.';
 },duration);
}
$('#replay').onclick=inspect;
$('#scenario').onclick=()=>{blocked=!blocked;inspect()};

const commands=new Map([['whoami',1],['traceroute career',2],['show experience',2],['show interfaces',3],['show security',4],['show projects',5],['show certifications',6],['ping naresh',7],['home',0]]);
const help=[...commands.keys(),'clear','exit'].join('   ·   ');
const log=$('#log'),input=$('#command'),historyLines=[];
let cursor=0;
$('#term').onclick=()=>{
 log.textContent='Enter a command to open a section. Use ↑ and ↓ for command history.\n\n'+help;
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
