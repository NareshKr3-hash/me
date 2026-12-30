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
const introduction=[
 ['Tony Stark had JARVIS. I’ve got Ping.','I named my workshop assistant after the first command I run when something stops responding.'],
 ['His first assignment','Scan my fingerprint and let me into the workshop. So far, he’s confirmed I’m reachable.']
];
// Each hiding place has separate desktop and portrait coordinates (percent).
const tasks=[
 ['Gateway','Testing the cable connection','Eight wires, one link light. I’m checking the latch one last time.','Look near the switch.',[711,347,613,222,93,7,10,6.4]],
 ['Identity','Scanning fingerprints','Identity confirmed. You’re still reachable.','Tap the workshop assistant beside the fingerprint.',null],
 ['Career','Tracing the next hop','I traced Naresh’s route from the service desk to network engineering. It took a few more hops than I expected.','Follow the illuminated route.',[550,289,608,211,52,10,2,5.5]],
 ['Network','Tuning the wireless signal','I turned my antenna three degrees. Please run another heat map.','Follow the rings around the access point.',[727,253,620,251,69,6,7,5.8]],
 ['Firewall','Inspecting a packet','The firewall let this one through. I’m still checking it for crumbs.','Check the packet approaching the first gate.',[313,314,241,256,56,25,3,4.9]],
 ['Projects','Soldering a chip','Anaya asked for more memory. I’m doing what I can with a soldering iron.','Check the circuit board.',[727,297,647,283,51,12,-4,6.2]],
 ['Credentials','Reviewing the training record','I’ve memorised the routing table. Apparently the exam has other questions.','Look beside the training material.',[699,291,636,179,77,2,25,7.4]],
 ['Destination','Sending a hello','I sent a SYN. Now I’m waiting for a SYN-ACK.','Look beside a cable connector.',[145,240,218,269,57,5,6,5.3]]
];
const huntKey='nk.findPing.v1';
let saved;
try{saved=JSON.parse(localStorage.getItem(huntKey))}catch{}
const found=new Set(tasks.map((_,i)=>i).filter(i=>Array.isArray(saved)&&saved.includes(i)));
const complete=()=>found.size===tasks.length;
function refreshHunt(){
 $('#hunt').textContent=(found.size?'Ping ':'Find Ping ')+(complete()?'✓':found.size+'/'+tasks.length);
 $('#hunt').ariaLabel='Find Ping · '+found.size+' of '+tasks.length+' found';

}
function award(){
 const badge=document.createElement('span');
 badge.className='ping-badge';
 badge.textContent='✧  Packet detective  ·  8/8';
 $('#info').prepend(badge);
}
function progress(){
 const done=complete();
 show('Workshop / '+found.size+' of '+tasks.length,done?'Bounty claimed':'Find Ping',[
  done?['Badge unlocked · Packet detective','Eight replies, zero packet loss. Ping left you a message in the portfolio terminal. Enter “ping ping” to read it.']:
  ['One robot, eight jobs','Find the moving robot arm in each chapter and tap it. Choose a chapter below to visit it. Find all eight to unlock a secret terminal message.']
 ]);
 if(done)award();
 const grid=document.createElement('div');
 grid.id='hunt-grid';$('#info').append(grid);
 tasks.forEach(([name],i)=>{
   const b=button('#hunt-grid',(found.has(i)?'✓ ':number(i)+' ')+name,()=>{details.close();go(i)});
   b.classList.toggle('collected',found.has(i));
 });
 if(done)button('#info','Open terminal ↗',()=>{details.close();$('#term').click()}).className='link';
 else if(!found.has(active)){
   const hint=button('#info','Hint for '+tasks[active][0],()=>{hint.textContent=tasks[active][3];hint.disabled=true});
   hint.className='link';
 }
}
$('#hunt').onclick=progress;
function collect(i){
 const repeat=found.has(i);
 found.add(i);
 try{localStorage.setItem(huntKey,JSON.stringify([...found]))}catch{}
 refreshHunt();
 const [name,task,line]=tasks[i];
 const rows=i===1?[...introduction]:[[task,'“'+line+'”']];
 if(complete())rows.push(['Bounty claimed · Packet detective','You found all eight. Type “ping ping” in the portfolio terminal for a message from Ping.']);
 show(name+' / '+found.size+' of 8',i===1?'Meet Ping':repeat?'Ping’s still here':'You found Ping',rows);
 if(complete())award();
 button('#info',complete()?'Open terminal ↗':'View hunt progress ↗',()=>{
   if(complete()){details.close();$('#term').click()}else progress();
 }).className='link';
}
// Mount and work surface coordinates are measured in an 800 × 450 view of each photo.
// The final values set link length, tool travel along the surface and cycle time.
const rigs=[];
tasks.forEach(([name,,,,mount],i)=>{
 const hit=button('#'+chapters[i].id+' .art','',()=>collect(i));
 hit.className='ping-target';
 hit.ariaLabel='Find Ping in '+name;
 hit.setAttribute('aria-haspopup','dialog');
 if(!mount){
   $('#meet-ping').onclick=()=>collect(i);
   return;
 }
 const [bx,by,tx,ty,length,sx,sy,period]=mount;
 const facing=tx>bx?-1:1, size=length/65;
 const light=['#77fbff','','#35f5ff','#28ffee','#66ffbd','#ffc388','#5cffe7','#70ffff'][i];
 const art=hit.parentElement,img=art.querySelector('img');
 hit.innerHTML=`<svg aria-hidden="true" viewBox="-150 -190 240 260" preserveAspectRatio="none" style="color:${light}">
   <ellipse cx="2" cy="1" rx="29" ry="5" fill="#000b"/>
   <g class="reflection" opacity=".27">
    <path d="M-18 3L-12 32H13L18 3Z" fill="url(#drum)"/>
    <ellipse cy="5" rx="16" ry="2" fill="currentColor"/>
   </g>
   <ellipse cx="34" cy="-3" rx="5" ry="1.7" fill="#03070b" stroke="#445260"/>
   <path d="M14 -5C26 -5 31 6 34 -3" fill="none" stroke="#040d12" stroke-width="3"/>
   <path d="M14 -6C26 -6 31 5 34 -4" fill="none" stroke="#516471" stroke-width=".75"/>
   <ellipse cy="-1" rx="21" ry="4" fill="url(#drum)" stroke="#080e14"/>
   <path d="M-16 -2L-14 -9L-8 -18H8L14 -9L16 -2Q0 3 -16 -2" fill="url(#drum)" stroke="#10191e"/>
   <path d="M-14 -6Q0 -3 14 -6" stroke="currentColor" fill="none" opacity=".6"/>
   <use class="link-a" href="#strut"/>
   <use href="#bearing" transform="translate(0 -17) scale(.3)"/>
   <g class="link-b">
    <use href="#strut" transform="scale(.353 .25)"/>
    <use href="#bearing" transform="scale(.26)"/>
   </g>
   <g class="nozzle">
    <rect x="0" y="-4" width="12" height="8" rx="2" fill="url(#alloy)"/>
    <path d="M11 -3L19 -1V1L11 3Z" fill="url(#alloy)"/>
    <use href="#bearing" transform="scale(.19)"/>
   </g>
   <g class="glint">
    <path class="ray" stroke="currentColor" stroke-width=".95"/>
    <g class="spot">
     <ellipse rx="7" ry="3" fill="currentColor" opacity=".4"/>
     <circle r="1.6" fill="white"/>
     ${i===5?'<path d="M-1 -4l-3 -6M-4 -2l-9 -5M2 -2l1 -5" stroke="#ffc370"/>':
       i===3?'<ellipse class="echo" rx="19" ry="8" fill="none" stroke="currentColor"/>':
       i===6?'<path d="M-69 0H9" stroke="currentColor" stroke-width="1.2"/>':''}
    </g>
   </g>
 </svg>`;
 const svg=hit.firstChild;
 // Match object-fit and object-position, including mobile crops. Keep the target
 // large enough to touch without rescaling the hardware independently.
 function align(){
   const style=getComputedStyle(img),w=img.clientWidth,h=img.clientHeight;
   const cover=style.objectFit==='cover', ratio=img.naturalWidth/img.naturalHeight||16/9;
   const iw=cover?Math.max(w,h*ratio):w,ih=cover?Math.max(h,w/ratio):h;
   const [px,py]=style.objectPosition.split(' ').map(parseFloat);
   const ax=iw/800,ay=ih/450;
   const cx=bx+(tx-bx)*(i===3?.32:i===7?.5:.2),cy=by-length*(i===7?.22:.61);
   const hw=Math.max(44,1.55*length*ax),hh=Math.max(44,(i===7?1.2:1.52)*length*ay);
   Object.assign(hit.style,{left:((w-iw)*px/100+cx*ax)+'px',top:((h-ih)*py/100+cy*ay)+'px',width:hw+'px',height:hh+'px'});
   Object.assign(svg.style,{width:240*ax*size+'px',height:260*ay*size+'px',
    left:(hw/2+(bx-cx-(facing===1?150:90)*size)*ax)+'px',top:(hh/2+(by-cy-190*size)*ay)+'px',
    transform:'scaleX('+facing+')'});
 }
 new ResizeObserver(align).observe(img);
 img.addEventListener('load',align);
 align();
 const get=s=>svg.querySelector('.'+s);
 const a=get('link-a'),b=get('link-b'),tool=get('nozzle'),ray=get('ray'),spot=get('spot'),glint=get('glint'),echo=get('echo');
 const point=(el,x,y,r)=>el.setAttribute('transform',`translate(${x} ${y}) rotate(${r*180/Math.PI})`);
 rigs[i]=time=>{
   const t=time/period%1, phase=t*2*Math.PI;
   // Pause on each solder pad. Other tools sweep continuously.
   const scan=i===5?Math.tanh(4*Math.sin(phase)):Math.sin(phase);
   const lift=Math.max(0,Math.cos(phase))**4;
   const x=(tx-bx+sx*scan)*facing/size,y=(ty-by+sy*scan)/size;
   const angle=[2.9,0,2.6,2.7,2.75,2.35,3,2.24][i]+.08*scan;
   const ux=Math.cos(angle),uy=Math.sin(angle);
   const reach=(i===5?20:26)+lift*13;
   const wx=x-reach*ux,wy=y-reach*uy;
   // Equal length links bend away from the workpiece.
   const shoulder=Math.atan2(wy+17,wx)+Math.acos(Math.min(1,Math.hypot(wx,wy+17)/130));
   const ex=65*Math.cos(shoulder),ey=-17+65*Math.sin(shoulder);
   a.setAttribute('transform',`translate(0 -17) rotate(${shoulder*180/Math.PI}) scale(.35326 .28)`);
   point(b,ex,ey,Math.atan2(wy-ey,wx-ex));
   point(tool,wx,wy,angle);
   ray.setAttribute('d',`M${wx+19*ux} ${wy+19*uy}L${x} ${y}`);
   point(spot,x,y,0);
   glint.setAttribute('opacity',(1-lift)*(i===5?.62+.37*Math.sin(phase*23):.85));
   if(echo)echo.setAttribute('transform','scale('+(1+.55*scan)+')');
 };
});
refreshHunt();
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
   const reply=cmd==='ping ping'?(complete()?'8 sent · 8 received · 0% loss\n\nPing > You found me on every shift. I’ve added you to my trusted devices.\n\n— Ping, employee of the packet':'Ping is out on a job. Find him in all eight chapters first.'):cmd==='help'?help:'Unknown command. Type help.';
   log.textContent=cmd==='clear'?'':log.textContent+'\n\n$ '+cmd+'\n'+reply;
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
// Solve the two fixed-length links for the scanner's position in the artwork.
const upper=$('#upper'), fore=$('#fore'), wrist=$('#wrist'), beam=$('#beam');
function poseArm(t){
 const phase=t*2*Math.PI/7;
 const sweep=Math.cos(phase);
 const x=1163+14*sweep*sweep, y=291-105*sweep;
 const dx=x-1269,dy=y-413;
 const distance=Math.hypot(dx,dy);
 const shoulder=Math.atan2(dy,dx)+Math.acos((distance**2+184**2-142**2)/(368*distance));
 const ex=1269+184*Math.cos(shoulder),ey=413+184*Math.sin(shoulder);
 const pose=(el,a,b,angle)=>el.setAttribute('transform',`translate(${a} ${b}) rotate(${angle*180/Math.PI})`);
 pose(upper,1269,413,shoulder);
 pose(fore,ex,ey,Math.atan2(y-ey,x-ex));
 const tilt=.14*Math.cos(phase)*Math.exp(-12*Math.sin(phase)**2);
 pose(wrist,x,y,tilt);
 pose(beam,x,y,tilt);
 beam.setAttribute('opacity',Math.min(1,Math.abs(Math.sin(phase))*3));
}
let armFrame,armStart;
function syncArm(){
 cancelAnimationFrame(armFrame);
 if(document.hidden)return;
 const pose=active===1?poseArm:rigs[active];
 if(!pose)return;
 if(reduced.matches){pose(1.75);return}
 armStart=performance.now();
 function tick(now){
   pose((now-armStart)/1000);
   armFrame=requestAnimationFrame(tick);
 }
 tick(armStart);
}
document.addEventListener('visibilitychange',syncArm);
reduced.addEventListener('change',syncArm);
let queued=false;
function render(){
 queued=false;
 const height=chapters[0].getBoundingClientRect().height;
 const at=Math.max(0,Math.min(7,scrollY/height));
 const index=Math.round(at);
 if(index!==active){
   active=index;
   syncArm();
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
