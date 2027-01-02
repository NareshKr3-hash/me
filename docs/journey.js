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
// Each chapter illustrates one possible Ethernet link, not a speed test.
const links=[
 [1,'1000BASE-T','Cat6 · RJ45','Four twisted copper pairs carry electrical signals in both directions. This is the familiar Ethernet lead between a desk and a switch.','#ffab62',4],
 [10,'10GBASE-T','Cat6A · RJ45','The plug still fits the same socket. Cat6A controls interference between cables, supporting 10 Gb/s over a full 100 m channel with compatible ports.','#ffce83',4],
 [25,'25GBASE-SR','OM4 multimode fibre · Duplex LC','The signal becomes light. A pair of fibres connects two optical transceivers, with one strand for each direction.','#51eddb',1],
 [40,'40GBASE-SR4','OM4 multimode fibre · MPO','Four parallel 10 Gb/s lanes carry traffic in each direction. Eight fibres are active in this link.','#64eaff',4],
 [100,'100GBASE-SR4','OM4 multimode fibre · MPO','Each of the four optical lanes now carries 25 Gb/s. The upgrade comes from the optics while the parallel fibre layout stays familiar.','#7dbaff',4],
 [200,'200GBASE-DR4','OS2 single-mode fibre · MPO','Four 50 Gb/s lanes run in each direction. This example switches to single-mode fibre for longer data centre links.','#b299ff',4],
 [400,'400GBASE-DR4','OS2 single-mode fibre · MPO','Four lanes at 100 Gb/s each make a 400 Gb/s link. A compatible switch can also split this connection into four independent 100G links.','#e49cff',4],
 [800,'800GBASE-DR8','OS2 single-mode fibre · MPO-16','Eight 100 Gb/s lanes in each direction use sixteen active fibres. This link has 800 times the capacity of the copper connection at Gateway.','#7fffe4',8]
];
const linkKey='nk.cable.v1';
let seenLinks=0;
try{seenLinks=Number(localStorage.getItem(linkKey))&255}catch{}
function strands(i,length,spacing){
 const [,,,,tone,lanes]=links[i],copper=i<2;
 const count=copper?8:lanes*2;
 let markup='';
 for(let n=0;n<count;n++){
   const pair=Math.floor(n/2);
   const colour=copper?['#ff9148','#87d88d','#68b4ff','#dc956f'][pair]:tone;
   const y=(copper?pair-1.5:n-(count-1)/2)*spacing;
   let d='M0 '+y;
   if(copper){
     const step=length/(length>500?32:12),height=(n%2?-1:1)*spacing*.54;
     for(let j=0;j<length/step-.1;j++)d+=' q'+step/2+' '+(j%2?-height:height)+' '+step+' 0';
   }else d+='h'+length;
   const thickness=length>500?.95:Math.min(4,spacing*.54);
   markup+='<path d="'+d+'" stroke="'+(copper&&n%2?'#ffe5cf':colour)+'" stroke-width="'+thickness+'" opacity=".65"/>';
   if(!copper||n%2===0)markup+='<path class="signal" d="'+d+'" stroke="'+(copper?colour:'#edffff')+'" stroke-width="'+thickness+'" stroke-dasharray="12 188" stroke-dashoffset="'+(-n*23)+'" style="--end:'+(-n*23-200)+';animation-direction:'+(n%2?'reverse':'normal')+'"/>';
 }
 return markup;
}
function updateLink(i){
 const [speed,standard,media,,tone,lanes]=links[i],btn=$('#link-rate');
 document.documentElement.style.setProperty('--wire',tone);
 document.documentElement.style.setProperty('--pace',(4.8-i*.49)+'s');
 btn.querySelector('span').textContent=speed+'G · '+(i<2?media.split(' ')[0]:i<5?'OM4':'OS2');
 btn.title='Inspect '+standard+' · '+media;
 btn.ariaLabel='Chapter '+(i+1)+' of 8. Inspect the '+speed+' gigabit link';
 $('#cable').innerHTML='<g transform="translate(0 10)" fill="none">'+strands(i,800,i<2?2.6:Math.min(4,11/(2*lanes-1)))+'</g>';
}
function connector(i){
 const copper=i<2,duplex=i===2,slots=copper?8:duplex?2:i===7?16:12;
 const spacing=copper?13:duplex?30:Math.min(7,58/(slots-1));
 let pins='';
 for(let j=0;j<slots;j++){
   const y=60+(j-(slots-1)/2)*spacing;
   const live=slots!==12||j<4||j>=8;
   pins+=copper?`<rect x="349" y="${y-2.8}" width="54" height="5.6" rx="1" fill="#f8bc62"/>`:
    `<circle cx="391" cy="${y}" r="${duplex?8:spacing*.39}" fill="${live?'var(--wire)':'#051219'}" stroke="#77a1ac" stroke-width=".7"/>`;
 }
 return `<svg id="cable-view" viewBox="0 0 450 120" aria-hidden="true">
 <path d="M0 60H112" stroke="#030709" stroke-width="82"/>
 <path d="M0 60H112" stroke="url(#alloy)" stroke-width="76"/>
 <path d="M0 60H112" stroke="var(--wire)" opacity=".28" stroke-width="76"/>
 <g transform="translate(100 60)" fill="none">${strands(i,186,spacing)}</g>
 <rect x="87" y="20" width="16" height="80" rx="4" fill="url(#drum)"/>
 <path d="M276 25H310L330 14H408V106H330L310 95H276Z" fill="url(#alloy)" stroke="#7f9ea8"/>
 <path d="M280 32V88M289 32V88M298 32V88M307 32V88" stroke="#05131c" stroke-width="4"/>
 <rect x="334" y="18" width="71" height="84" rx="4" fill="#08141c" stroke="#658995"/>
 ${pins}
 </svg>`;
}
function inspectLink(){
 const i=active,[speed,standard,media,description]=links[i];
 seenLinks|=1<<i;
 try{localStorage.setItem(linkKey,String(seenLinks))}catch{}
 const count=seenLinks.toString(2).replaceAll('0','').length;
 const duration=speed===1?'8 s':(8000/speed)+' ms';
 show('Hidden journey / '+count+' of 8',speed+' Gb/s · '+(i<2?'Copper':'Fibre'),[
   [standard+' · '+media,description],
   ['1 GB in '+duration,'Ideal transfer time at this link rate, excluding protocol overhead and other bottlenecks.']
 ]);
 const info=$('#info');
 info.insertAdjacentHTML('afterbegin',connector(i));
 const list=document.createElement('div');list.id='link-list';info.append(list);
 links.forEach(([rate,,,,colour],j)=>{
   const b=button('#link-list',rate+'G',()=>{details.close();go(j)});
   b.style.setProperty('--tone',colour);
   b.classList.toggle('seen',Boolean(seenLinks&(1<<j)));
   b.ariaLabel=rate+' gigabits · '+tasks[j][0]+(b.classList.contains('seen')?' · discovered':'');
   if(i===j)b.setAttribute('aria-current','step');
 });
 const note=document.createElement('p');
 note.textContent=count===8?'All eight links discovered. Your 1 GB transfer went from 8 seconds to 10 milliseconds.':'Open the speed indicator in each chapter to discover all eight links.';
 info.append(note);
}
$('#link-rate').onclick=inspectLink;
const introduction=[
 ['Tony Stark had JARVIS. I’ve got Ping.','I named my workshop assistant after the first command I run when something stops responding.'],
 ['His first assignment','Scan my fingerprint and let me into the workshop. So far, he’s confirmed I’m reachable.']
];
// Hiding places use the artwork's 800 × 450 coordinate system.
const tasks=[
 ['Gateway','Port of entry','There was a perfectly good empty port. I moved in.','Look inside the empty port beside the cable.',[546,216,86]],
 ['Identity','Double take','I tried copying your fingerprint. Turns out I need fingers.','Check the left edge of the glowing reader.',[457,264,83]],
 ['Career','Hitching a ride','I asked for the fastest route. Nobody mentioned the hops.','Watch the packet near the last stop.',[609,204,77]],
 ['Network','Power nap','Full bars, warm router, perfect nap. Who changed the channel?','Look for a sleepy face by the wireless signal.',[513,275,85]],
 ['Firewall','Playing hide-and-seek','I picked a spot behind the firewall. I thought that meant you couldn’t see me.','Look over the far edge, past the last gate.'],
 ['Projects','Juggling bits','I started with one bit. Then it multiplied.','Watch the lights over the chip.',[642,254,100]],
 ['Credentials','Graduation day','Naresh did all the studying. I just wanted to throw the hat.','Look for a tiny graduation cap beside the certificate.',[690,294,90]],
 ['Destination','One last wave','That’s my version of a three-way handshake. Your turn!','Check the plug on the left.',[157,242,96]]
];
// Additional spots pair their artwork coordinates with a matching hint.
const spots=[
 [[[446,203,76],'Try two ports to the left of the cable.'],[[490,211,76],'Look under the green link light.']],
 [[[568,325,80],'Look below the centre of the fingerprint.'],[[680,362,85],'Check the vents on the right beneath the scanner.']],
 [[[273,336,75],'Look below the first two stops.'],[[431,307,75],'Check the copper traces below the middle stops.']],
 [[[455,323,88],'Try the front edge below the switch.'],[[699,278,88],'Look to the right of the wireless signal.']],
 [[[451,265],'Look between the first two gates.'],[[573,256],'Check the gap just before the final gate.']],
 [[[489,236,91],'Try the left edge of the processor.'],[[710,282,90],'Check the circuitry to the right of the chip.']],
 [[[506,288,86],'Look left of the glowing certificate.'],[[621,353,83],'Check the front grille below the certificate.']],
 [[[643,242,96],'Try the plug on the right.'],[[400,294,83],'Look at the packet halfway across.']]
];
const mounts={4:[736,244]};
tasks.forEach((task,i)=>spots[i].unshift([task[4]||mounts[i],task[3]]));
// About Me chooses between two scanner mounts and three hiding places.
spots[1].push([[1269,475,1],'Watch the claw to the right of the fingerprint.'],
              [[733,475,-.88],'Look for a laser on the left of the fingerprint.']);
function nextSpot(i,previous){
 const candidates=spots[i].map((_,n)=>n).filter(n=>n!==previous);
 if(i!==1)return candidates[Math.floor(Math.random()*candidates.length)];
 const arm=Math.random()<.5;
 const pool=candidates.filter(n=>(n>=3)===arm);
 return pool[Math.floor(Math.random()*pool.length)];
}
const huntKey='nk.findPing.v1';
let saved;
try{saved=JSON.parse(localStorage.getItem(huntKey))}catch{}
// Earlier versions stored just the list of finds.
const previous=Array.isArray(saved)?saved:saved?.found;
const found=new Set(tasks.map((_,i)=>i).filter(i=>Array.isArray(previous)&&previous.includes(i)));
const positions=spots.map((options,i)=>{
 const n=saved?.positions?.[i];
 return Number.isInteger(n)&&options[n]?n:i===1?nextSpot(i):0;
});
// Keep pre-timer finds without giving a partially completed round a head start.
const complete=()=>found.size===tasks.length;
const bestKey=huntKey+'.bestMs';
function readBest(){
 try{
   const value=Number(localStorage.getItem(bestKey));
   if(Number.isSafeInteger(value)&&value>0)return value;
 }catch{}
 return null;
}
let bestMs=readBest();
let startedAt=found.size&&!complete()&&saved?.startedAt>0&&Number.isSafeInteger(saved.startedAt)&&saved.startedAt<=Date.now()?saved.startedAt:null;
let resultMs=complete()&&saved?.resultMs>0&&Number.isSafeInteger(saved.resultMs)?saved.resultMs:null;
let clockInterval;
saveRound();
const currentSpot=i=>spots[i][positions[i]];
function saveRound(){
 try{localStorage.setItem(huntKey,JSON.stringify({found:[...found],positions,startedAt,resultMs}))}catch{}
}
const alignTargets=[];
function huntTime(ms,precise=false){
 const seconds=Math.floor(ms/1000);
 const pair=n=>String(n).padStart(2,'0');
 const hours=Math.floor(seconds/3600);
 return (hours?hours+':':'')+pair(Math.floor(seconds/60)%60)+':'+pair(seconds%60)+(precise?'.'+String(ms%1000).padStart(3,'0'):'');
}
function tickHunt(){
 const elapsed=resultMs??(startedAt===null?null:Math.max(0,Date.now()-startedAt));
 const clock=elapsed===null?'':huntTime(elapsed);
 $('#hunt-clock').textContent=clock;
 const display=$('#hunt-elapsed');
 if(display)display.textContent=resultMs!==null?huntTime(resultMs,true):clock||'00:00';
}
function refreshHunt(){
 $('#hunt span').textContent=(found.size?'Found ':'Find Ping ')+found.size+'/'+tasks.length;
 $('#hunt').ariaLabel='Find Ping · '+found.size+' of '+tasks.length+' found';
 clearInterval(clockInterval);
 tickHunt();
 if(startedAt!==null)clockInterval=setInterval(tickHunt,1000);
}
function huntStats(record=false){
 const stats=document.createElement('div');
 stats.className='hunt-stats';
 if(found.size&&startedAt===null&&resultMs===null){
   stats.textContent='This hunt began before timing was available. Play again after finishing to set a time.';
 }else{
   stats.innerHTML='<div>'+(complete()?'Your time':'Elapsed')+'<strong id="hunt-elapsed"></strong></div>'+
     '<div>'+(record?'New best!':'Personal best')+'<strong>'+(bestMs===null?'—':huntTime(bestMs,true))+'</strong></div>';
   stats.classList.toggle('record',record);
 }
 $('#info').prepend(stats);
 tickHunt();
}
function completionActions(){
 const actions=document.createElement('div');
 actions.id='hunt-actions';
 $('.ping-badge').after(actions);
 button('#hunt-actions','Play again',()=>{
   found.clear();
   startedAt=resultMs=null;
   spots.forEach((options,i)=>{
     positions[i]=nextSpot(i,positions[i]);
     alignTargets[i]();
   });
   saveRound();
   refreshHunt();
   details.close();
   go(0);
 });
 button('#hunt-actions','Open terminal ↗',()=>{details.close();$('#term').click()});
}
function award(){
 const badge=document.createElement('span');
 badge.className='ping-badge';
 badge.textContent='✧  Packet detective  ·  8/8';
 $('.hunt-stats').after(badge);
}
function progress(){
 const done=complete();
 show('Workshop / '+found.size+' of '+tasks.length,done?'Bounty claimed':'Find Ping',[
  done?['Eight replies, zero packet loss','Type “ping ping” in the terminal to read Ping’s secret message.']:
  ['Where’s Ping?','Tap Ping once in each chapter. The clock runs from your first find to your eighth, even across reloads. Your best time stays in this browser.']
 ]);
 huntStats();
 if(done)award();
 const grid=document.createElement('div');
 grid.id='hunt-grid';$('#info').append(grid);
 tasks.forEach(([name],i)=>{
   const b=button('#hunt-grid',(found.has(i)?'✓ ':number(i)+' ')+name,()=>{details.close();go(i)});
   b.classList.toggle('collected',found.has(i));
 });
 if(found.size===tasks.length-1){
   const missing=document.createElement('p');
   missing.textContent='Still hiding in '+tasks.find((_,i)=>!found.has(i))[0]+'.';
   $('#info').append(missing);
 }
 if(done)completionActions();
 else if(!found.has(active)){
   const hint=button('#info','Hint for '+tasks[active][0],()=>{hint.textContent=currentSpot(active)[1];hint.disabled=true});
   hint.className='link';
 }
}
$('#hunt').onclick=progress;
function collect(i){
 const repeat=found.has(i);
 const now=Date.now();
 if(!found.size)startedAt=now;
 found.add(i);
 let record=false;
 if(complete()&&startedAt!==null){
   resultMs=Math.max(1,now-startedAt);
   startedAt=null;
   bestMs=readBest()??bestMs;
   if(bestMs===null||resultMs<bestMs){
     record=true;
     bestMs=resultMs;
     try{localStorage.setItem(bestKey,String(bestMs))}catch{}
   }
 }
 saveRound();
 refreshHunt();
 const [name,task,line]=tasks[i];
 const rows=i===1&&positions[1]>=3?[['Scanner mode','“No fingerprints on file. Just a few perfectly good claw marks.”']]:[[task,'“'+line+'”']];
 show(name+' / '+found.size+' of 8',repeat?'Ping’s still here':complete()?'All eight found!':'You found Ping',rows);
 huntStats(record);
 if(complete()){
   award();
   completionActions();
   const message=document.createElement('p');
   message.textContent='Type “ping ping” in the terminal to read Ping’s secret message.';
   $('#info').append(message);
 }else button('#info','View hunt progress ↗',progress).className='link';
}
const rigs=[];
let traceStarted=-Infinity;
const pingFace=`<g class="visor">
     <rect x="-25" y="-14" width="53" height="29" rx="12" fill="url(#shell)" stroke="#202c34"/>
     <use href="#bearing" transform="translate(24 1) scale(.26 .32)" opacity=".66"/>
     <rect x="-24" y="-10" width="42" height="22" rx="10" fill="#010608" stroke="#41535a" stroke-width=".8"/>
     <path d="M-23 -5Q-21 -10 -14 -10H5" stroke="currentColor" opacity=".52" fill="none"/>
     <g class="eyes" fill="currentColor">
      <rect x="-12" y="-4" width="5" height="9" rx="2.5"/>
      <rect x="2" y="-4" width="5" height="9" rx="2.5"/>
     </g>
    </g>`;
function hideBehindFirewall(hit){
 // Only the upper joint and the sensor housing clear the back of the chassis.
 hit.innerHTML=`<svg viewBox="0 0 104 90" aria-hidden="true">

  <g clip-path="url(#rim)">
   <g class="link-b">
    <g opacity=".53">
     <use href="#strut" transform="translate(72 83) rotate(-118) scale(.24 .31)"/>
     <use href="#bearing" transform="translate(65 70) scale(.34)"/>
    </g>
    ${pingFace}
   </g>
  </g>
  <path d="M20 79L90 75" stroke="currentColor" opacity=".17"/>
  <ellipse class="reflection" cx="53" cy="81" rx="18" ry="3" fill="currentColor" opacity=".13"/>
 </svg>`;
 const neck=hit.querySelector('.link-b'),visor=hit.querySelector('.visor'),eyes=hit.querySelector('.eyes');
 const ease=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
 return time=>{
   const age=reduced.matches?Infinity:(performance.now()-traceStarted)/1000;
   const t=time%12;
   const peek=ease((t-1)/1.1)-ease((t-4.8)/1.5)+.7*(ease((t-8)/.6)-ease((t-9.4)/.95));
   const watch=ease(age/.35)-ease((age-1.7)/.9);
   const duck=blocked?ease((age-.96)/.22)-ease((age-1.75)/.95):0;
   const rise=Math.max(peek,watch)*(1-duck);
   const look=watch?watch*(2*ease(age/1.45)-1):-.65+.45*Math.sin(time*1.35);
   const blink=Math.max(0,1-Math.abs(t-3.2)*10,1-Math.abs(t-8.9)*11);
   neck.setAttribute('transform',`translate(${4*look} ${24-21*rise+24*duck+Math.sin(time*2)*.65})`);
   visor.setAttribute('transform',`translate(49 45) rotate(${-6+look*9+rise*5})`);
   eyes.setAttribute('transform',`translate(${5*look} ${-2*rise}) scale(1 ${1-.92*blink})`);
 };
}
tasks.forEach(([name],i)=>{
 const hit=button('#'+chapters[i].id+' .art','',()=>collect(i));
 hit.className='ping-target';
 hit.ariaLabel='Find Ping in '+name;
 hit.setAttribute('aria-haspopup','dialog');
 if(i===4){
   rigs[i]=hideBehindFirewall(hit);
   alignTargets[i]=()=>{
     const [[x,y]]=currentSpot(i);
     hit.style.left=x/8+'%';
     hit.style.top=y/4.5+'%';
   };
   alignTargets[i]();
   return;
 }
 if(i===1)$('#meet-ping').onclick=()=>show('02 / Workshop','Meet Ping',introduction);
 rigs[i]=playfulPing(hit,i);
});
let wakeTime=-Infinity;
function playfulPing(hit,i){
 const img=hit.parentElement.querySelector('img');
 const hasArm=i===3||i===6;
 const extras={
  3:'<g class="snore" fill="currentColor" font-family="monospace" font-size="14"><text x="67" y="38">z</text><text x="76" y="27">Z</text></g>',
  5:'<g fill="currentColor" class="bits glint"><circle r="4"/><circle r="3" fill="white"/><circle r="3.5"/></g>',
  6:'<g class="cap"><path d="M-13 0v8q13 6 26 0V0" fill="#142737" stroke="#67899b"/><path d="M-24 0L0 -9 24 0 0 8Z" fill="#102131" stroke="currentColor"/><path d="M0 0L20 2v12" fill="none" stroke="#ffcc58" stroke-width="2"/><circle cx="20" cy="15" r="2" fill="#ffcc58"/></g>',
  7:'<g class="wave"><path d="M0 0V-18" stroke="#597581" stroke-width="6"/><use href="#bearing" transform="scale(.19)"/><path d="M0 -17l-8 -6v-7M0 -17l8 -6v-7" fill="none" stroke="url(#drum)" stroke-width="5" stroke-linecap="round"/><circle cy="-18" r="3" fill="currentColor"/></g>'
 };
 hit.innerHTML=`<svg viewBox="0 0 104 90" aria-hidden="true">
 <ellipse class="reflection" cx="52" cy="78" rx="20" ry="3" opacity=".25" fill="currentColor"/>
 ${hasArm?`<g class="little-arm"><ellipse cx="93" cy="77" rx="16" ry="3" fill="#000a"/><path d="M80 76L86 65H100L106 76Z" fill="url(#drum)"/><use href="#strut" class="lower"/><use href="#strut" class="upper"/><use href="#bearing" transform="translate(93 67) scale(.19)"/><use class="joint" href="#bearing"/></g>`:''}
 <g clip-path="url(#rim)"><g class="link-b">
 ${hasArm?'':'<use href="#strut" transform="translate(62 101) rotate(-102) scale(.26 .32)" opacity=".65"/>'}
 ${pingFace}</g></g>${extras[i]||''}</svg>`;
 const svg=hit.firstChild;
 function align(){
   const [[x,y,width]]=currentSpot(i);
   if(i===1){
     const arm=positions[i]>=3;
     $('#arm').style.visibility=arm?'inherit':'hidden';
     svg.style.display=arm?'none':'';
     if(arm){
       $('#scanner-arm').setAttribute('transform',`translate(${x} ${y}) scale(${width} ${Math.abs(width)}) translate(-1269 -475)`);
       Object.assign(hit.style,{left:(x-60*width)/13.66+'%',top:(y-157*Math.abs(width))/7.68+'%',
         width:17*Math.abs(width)+'%',height:44*Math.abs(width)+'%'});
       return;
     }
   }
   const style=getComputedStyle(img),w=img.clientWidth,h=img.clientHeight;
   const ratio=img.naturalWidth/img.naturalHeight||16/9,cover=style.objectFit==='cover';
   const iw=cover?Math.max(w,h*ratio):w,ih=cover?Math.max(h,w/ratio):h;
   const [px,py]=style.objectPosition.split(' ').map(parseFloat);
   const size=Math.max(40,Math.min(iw/800,ih/450)*width);
   const anchorX=i===2 && !positions[i] && w<420?598:x;
   const left=Math.max(23,Math.min(w-23,(w-iw)*px/100+anchorX*iw/800));
   const top=(h-ih)*py/100+y*ih/450;
   Object.assign(hit.style,{left:left+'px',top:(top-size*(hasArm?.32:.25))+'px',width:Math.max(44,size*.82)+'px',height:Math.max(44,size*.64)+'px'});
   Object.assign(svg.style,{width:size+'px',left:'50%',top:'50%',transform:hasArm?'translate(-50%,-48.58%) scale(var(--hunt-scale))':'translate(-50%,-56.67%) scale(var(--hunt-scale))'});
 }
 alignTargets[i]=align;
 new ResizeObserver(align).observe(img);
 img.addEventListener('load',align);
 align();
 const get=s=>svg.querySelector('.'+s),head=get('visor'),eyes=get('eyes'),neck=get('link-b');
 const prop=svg.lastElementChild;
 const lower=get('lower'),upperLink=get('upper'),joint=get('joint');
 const place=(el,a,b,r=0)=>el.setAttribute('transform',`translate(${a} ${b}) rotate(${r})`);
 const {sin,cos,PI}=Math;
 const pulse=(d,w)=>Math.exp(-((d/w)**2));
 return t=>{
   let dx=0,dy=0,turn=0,look=0,up=0,open=1;
   const blink=1-.92*pulse(t%4.7-3,.095);
   switch(i){
    case 0:{ // Check both ways before peeking out of the empty socket.
     const side=Math.tanh(3*sin(1.45*t));
     dx=side*5;dy=7+16*pulse(t%8-5.7,.85);turn=side*9;look=side*5;
     break;
    }
    case 1:{ // Peek up and wink as the laser passes.
     const wink=pulse(t%7-1.75,.16);
     dy=10+8*cos(t*2*PI/7);turn=-9+6*sin(t*2);look=3;up=-2;
     eyes.lastElementChild.setAttribute('transform',`scale(1 ${1-.92*wink})`);
     break;
    }
    case 2:{ // Three little hops, then coast on the packet.
     const beat=t%5;
     dy=beat<2.4?-19*Math.abs(sin(beat*PI/.8)):1.5*sin(t*3);
     turn=dy*.6+4*sin(t*2);look=4;up=-2;
     break;
    }
    case 3:{ // Selecting a network node wakes Ping.
     const age=reduced.matches?Infinity:(performance.now()-wakeTime)/1000;
     const awake=Math.max(pulse(t%10-6,.75),Math.exp(-age*1.6));
     dy=9+2*sin(t*2)-12*awake;turn=14-25*awake;open=.22+.78*awake;
     prop.setAttribute('opacity',(1-awake)*(.55+.45*sin(t*2)));
     place(prop,1,-5*sin(t*2));
     break;
    }
    case 5:{
     dy=10+1.7*sin(t*6);look=5*sin(t*3);up=-3;
     [...prop.children].forEach((bit,j)=>{
       const a=t*3+j*2*PI/3;
       place(bit,51+32*sin(a),31-24*Math.abs(cos(a)));
     });
     break;
    }
    case 6:{
     const toss=Math.min(1,Math.max(0,(t%6-1.1)/1.35));
     const flight=4*toss*(1-toss);
     dy=9+4*pulse(t%6-2.5,.16);turn=flight*9;up=-4*flight;
     place(prop,49+6*sin(toss*2*PI),22+dy-26*flight,360*toss-5);
     break;
    }
    case 7:{
     const wave=Math.max(0,sin(t*1.2));
     turn=-7+5*sin(t*1.2);look=3;dy=6-4*wave;
     place(prop,77,71,47-37*wave+wave*26*sin(12*t));
     break;
    }
   }
   if(hasArm){
     // Two 24-unit links from the pedestal to the hinge on the visor.
     dy-=14;
     const a=turn*PI/180;
     const wx=49+dx+24*cos(a)-sin(a),wy=50+dy+24*sin(a)+cos(a);
     const angle=Math.atan2(wy-67,wx-93)+Math.acos(Math.min(1,Math.hypot(wx-93,wy-67)/48));
     const ex=93+24*cos(angle),ey=67+24*sin(angle);
     const link=(part,x,y,r)=>part.setAttribute('transform',`translate(${x} ${y}) rotate(${r*180/PI}) scale(.13043 .17)`);
     link(lower,93,67,angle);
     link(upperLink,ex,ey,Math.atan2(wy-ey,wx-ex));
     joint.setAttribute('transform',`translate(${ex} ${ey}) scale(.17)`);
   }
   place(neck,dx,dy);
   place(head,49,50,turn);
   eyes.setAttribute('transform',`translate(${look} ${up}) scale(1 ${open*blink})`);
 };
}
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
 wakeTime=performance.now();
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
 ['AFO','All for One · Home media server','I built All for One so a spare Android phone or Windows PC can serve a media library over home Wi-Fi. The Android TV and Google TV client discovers nearby servers, so viewers can select one with the remote without typing an IP address.','Home networking','https://github.com/NareshKr3-hash/All-for-One/releases/latest'],
 ['Windows Flash','PC cleaner for Windows 10 and 11','Windows Flash combines a cleanup utility for Windows 10 and 11 with step-by-step guides for diagnosing slow PCs.','Windows utility','https://nareshkr3-hash.github.io/Windows-Flash/'],
 ['SkimMail','Gmail storage visualisation','SkimMail maps Gmail storage by sender so you can identify which messages occupy the most space and organise them in groups. The full Windows edition also supports reading and replying to messages.','Windows app','https://nareshkr3-hash.github.io/SkimMail/'],
 ['Sniffra','Coming soon']
];
function project(i){
 $('#projects .ping-target').style.color=['#c49aff','#89ccff','#64eeff','#9bffde','#fd8ddd','#ffb68c'][i];
 select('#products',i);
 const [name,subtitle,desc,status,url,extra]=projects[i];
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
 traceStarted=performance.now();
 $('#security').classList.toggle('block',blocked);
 $('#scenario').textContent=blocked?'Show allowed traffic':'Show denied traffic';
 $('#checks span:last-child').textContent=blocked?'Deny':'Allow';
 const result=$('#decision'),pulse=$('#pulse');
 result.textContent='Simulation · Matching the session to a policy…';
 pulse.getAnimations().forEach(a=>a.cancel());
 const duration=reduced.matches?0:1550;
 const bump=riding&&blocked&&!reduced.matches;
 if(riding){
   ride.trace(bump);
   if(reduced.matches)destination();
 }
 if(duration&&!bump) pulse.animate([{left:'30%',top:'57%',opacity:1},{left:'65%',top:'53%',opacity:1,offset:.65},{left:blocked?'77%':'96%',top:blocked?'52%':'45%',opacity:0}],duration);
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
   const reply=cmd==='ping ping'?(complete()?'8 sent · 8 received · 0% loss\n\nPing > You found all my hiding spots. I’ve added you to my trusted devices.\n\n— Ping':'Ping is hiding. Find him in all eight chapters first.'):cmd==='help'?help:'Unknown command. Type help.';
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
const playIdentity=rigs[1];
rigs[1]=time=>positions[1]>=3?poseArm(time):playIdentity(time);
let armFrame,armStart;
function syncArm(){
 cancelAnimationFrame(armFrame);
 if(document.hidden)return;
 const pose=rigs[active];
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
// Project a curved fibre tunnel through a moving camera. Depth follows scroll
// position, so the same path can be traversed in either direction.
const canvas=$('#transition'),ctx=canvas.getContext('2d');
function flight(t,chapter){
 const w=canvas.width,h=canvas.height,pi=Math.PI;
 ctx.clearRect(0,0,w,h);
 if(t<.02||t>.98||reduced.matches)return;
 const fade=Math.sin(pi*t)**2;
 ctx.fillStyle='rgba(0,5,10,'+(.95*fade)+')';
 ctx.fillRect(0,0,w,h);
 const bend=Math.sin(t*pi*2)*w*.28;
 const color=links[chapter][4].slice(1).match(/../g).map(v=>parseInt(v,16)).join(',');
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

let riding=false,ride,queued=false,position,goal,lastFrame=0;
function switchMode(enabled){
 ride?.trace(false);
 riding=enabled;
 document.body.classList.toggle('riding',riding);
 if(riding&&!ride)ride=createVoyage($('#voyage'),$('#transit'),links,tasks);
 position=undefined;
 resize();
 const focusTarget=riding?'#exit-ride':active===0?'#enter-ride':'#home-link';
 $(focusTarget).focus({preventScroll:true});
}
$('#enter-ride').onclick=()=>switchMode(true);
$('#exit-ride').onclick=()=>switchMode(false);
function display(at,height){
 const index=Math.round(at);
 if(index!==active){
   active=index;updateLink(index);syncArm();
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
   if(!riding){
     s.querySelector('.ping-target').style.opacity='';
     s.style.visibility=Math.abs(diff)<1?'visible':'hidden';
     s.style.opacity=reduced.matches?1:Math.max(0,1-Math.abs(diff)*1.8);
     s.style.transform=reduced.matches?'none':'translateY('+diff*height+'px)';
     continue;
   }
   const opacity=Math.max(0,1-Math.abs(diff)*4.6);
   if(opacity)s.querySelector('.ping-target').style.opacity=Math.max(0,1-Math.abs(diff)*9.6);
   s.style.visibility=opacity?'visible':'hidden';
   s.style.opacity=opacity;
   s.style.transform=reduced.matches?'none':'perspective(100vh) translateZ('+diff*95+'vh)';
 }
}

function destination(){
 const height=chapters[0].getBoundingClientRect().height;
 goal=Math.max(0,Math.min(7,scrollY/height));
 if(!riding){
   display(goal,height);
   flight(goal%1,Math.floor(goal));
   return;
 }
 if(position===undefined||reduced.matches){
   position=goal;display(position);ride.draw(position,0,0,true);
 }else requestRide();
}
function requestRide(){
 if(riding&&!queued&&!document.hidden){queued=true;requestAnimationFrame(frame)}
}
function frame(now){
 queued=false;
 if(!riding)return;
 const dt=Math.min(.06,(now-lastFrame)/1000);
 if(dt<.016&&!reduced.matches){requestRide();return}
 lastFrame=now;
 const distance=goal-position;
 if(Math.abs(distance)<.0008||reduced.matches)position=goal;
 else{
   const speed=.63+Math.max(0,Math.abs(distance)-.9)*2.8;
   position+=Math.sign(distance)*Math.min(speed*dt,Math.abs(distance)*(1-Math.exp(-dt*8)));
 }
 if(distance!==0)display(position);
 ride.draw(position,now/1000,Math.min(1,Math.abs(distance)*4),reduced.matches);
 if(!reduced.matches&&!document.hidden&&!$('dialog[open]'))requestRide();
}
function resize(){
 if(riding)ride.resize();
 else{canvas.width=innerWidth;canvas.height=innerHeight}
 destination();
}
addEventListener('scroll',destination,{passive:true});
addEventListener('resize',resize);
document.addEventListener('visibilitychange',requestRide);
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',requestRide));
reduced.addEventListener('change',resize);
resize();

// An orbiting perspective camera projects the eight chapter devices onto the board.
function installMap(){
 const map=$('#map'),board=$('#board'),surface=$('#board canvas'),g=surface.getContext('2d');
 const cyan='#49f7ec',red='#ff716c',names=['Gateway','Identity','Career','Network','Firewall','Projects','Training','Contact'];
 const labels=names.map((name,i)=>button('#board nav',name,()=>{map.close();go(i)}));
 const pause=$('#map-pause'),rule=$('#map-rule'),status=$('#map-status');
 let yaw=.13,pitch=.77,drag,frame,last=0,clock=0,paused=reduced.matches,deny=false;
 let w,h,scale,points,portrait;
 function project3([x,y,z]){
   const depth=z*Math.cos(yaw)+x*Math.sin(yaw);
   const focal=portrait?42:20;
   const zoom=focal/(focal-depth*Math.cos(pitch)-y*Math.sin(pitch));
   return [w/2+(x*Math.cos(yaw)-z*Math.sin(yaw))*scale*zoom,
     h*.46+(depth*Math.sin(pitch)-y*Math.cos(pitch))*scale*zoom];
 }
 function path(points,fill,stroke,width=1){
   g.beginPath();
   points.forEach((p,i)=>{const [x,y]=project3(p);if(i)g.lineTo(x,y);else g.moveTo(x,y)});
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 function box(x,y,z,a,b,d,top,front,edge){
   const face=[[x-a,y,z-d],[x+a,y,z-d],[x+a,y,z+d],[x-a,y,z+d]];
   const lid=face.map(([x,y,z])=>[x,y+b,z]);
   for(const i of [1,3,2]){
     const j=(i+1)%4;
     path([face[i],face[j],lid[j],lid[i]],i===2?front:'#07151f',edge,.7);
   }
   path(lid,top,edge,.9);
 }
 function dot(p,r,color){
   const [x,y]=project3(p);
   g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 }
 function device(i,selected){
   const [x,,z]=points[i],c=i===4&&deny?red:i===5?'#c7a2ff':cyan;
   const rim=selected?c:'#528597';
   g.shadowColor=c;g.shadowBlur=selected?18:4;
   box(x,0,z,.85,.08,.62,'#0e2f3a','#05181e',rim);
   g.shadowBlur=0;
   const stacks=[1,1,3,2,1,1,2,1][i];
   for(let j=0;j<stacks;j++){
     const y=.09+.215*j;
     box(x,y,z,.72,.205,.49,'#234253','#091621','#416271');
     for(let k=-3;k<=3;k++){
       const a=x+k*.18;
       path([[a-.055,y+.045,z+.495],[a+.055,y+.045,z+.495],[a+.055,y+.16,z+.495],[a-.055,y+.16,z+.495]],'#010609','#496574',.5);
       dot([a+.035,y+.14,z+.5],Math.max(.75,scale*.013),Math.sin(clock*9+k+i)>-.6?c:'#285261');
     }
   }
   const y=.11+.215*stacks;
   if([1,4,6,7].includes(i)){
     const glyph={1:'ID',4:deny?'×':'✓',6:'CCNP',7:'@'}[i];
     box(x,y,z,.46,.64,.046,c+'4a','#061b25',c);
     const [px,py]=project3([x,y+.32,z+.05]);
     g.fillStyle=c;g.font='bold '+Math.max(10,scale*(i===6?.2:.35))+'px Consolas, monospace';
     g.textAlign='center';g.textBaseline='middle';g.fillText(glyph,px,py);
   }else if(i===5){
     box(x,y,z,.36,.11,.31,'#261c43','#100b21',c);
     for(let k=0;k<18;k++){
       const a=k*2.4+clock,t=(k/18+clock*.45)%1;
       dot([x+.36*Math.sin(a)*t,y+.12+t*.83,z+.3*Math.cos(a)*t],1.4,c);
     }
   }else if(i===3){
     for(const side of [-1,1])path([[x+.58*side,y,z-.3],[x+.67*side,y+.58,z-.3]],null,c,2);
     for(let k=1;k<4;k++)path(Array.from({length:16},(_,n)=>{
       const a=(n/15-.5)*1.7;return [x+.16*k*Math.sin(a),y+.16*k*Math.cos(a),z];
     }),null,c,1.7);
   }else{
     for(let k=-2;k<=2;k++)path([[x-.35,y,z+k*.11],[x+.35,y,z+k*.11]],null,'#091e29',2);
   }
 }
 function draw(){
   const route=clock/1.35%(deny?6:9),step=Math.min(deny?4:7,Math.floor(route));
   g.clearRect(0,0,w,h);
   for(let k=-15;k<=15;k++){
     path([[k,-.08,-12],[k,-.08,12]],null,'#24536355');
     path([[-12,-.08,k],[12,-.08,k]],null,'#24536355');
   }
   for(let i=0;i<7;i++){
     const offline=deny&&i>=4,colour=offline?'#284452':deny&&i===3?red:cyan;
     const a=points[i],b=points[i+1];
     path([a,b],null,colour+'33',7);
     path([a,b],null,colour,1.5);
     if(!offline){
       const t=i===step?Math.min(1,route-i):(clock*.48+i*.33)%1;
       g.shadowColor=colour;g.shadowBlur=12;
       dot(a.map((v,j)=>v+(b[j]-v)*t),i===step?5:2,'#edffff');g.shadowBlur=0;
     }
   }
   const order=points.map((p,i)=>i).sort((a,b)=>project3(points[a])[1]-project3(points[b])[1]);
   for(const i of order){
     device(i,i===step);
     const [x,y]=project3(points[i]);
     const label=labels[i];
     label.style.left=x+'px';label.style.top=(y+scale*(portrait?.63:.78)+8)+'px';
     if(i===step)label.setAttribute('aria-current','step');else label.removeAttribute('aria-current');
     label.classList.toggle('denied',deny&&i===4);
   }
   const message=deny&&step===4?'05 / Packet denied':route>=8?'08 / Delivered':number(step)+' / '+names[step]+' · '+links[step][0]+'G';
   if(status.textContent!==message)status.textContent=message;
 }
 function fit(){
   if(!map.open)return;
   w=board.clientWidth;h=board.clientHeight;portrait=w<h;
   if(portrait){yaw=Math.min(.1,Math.max(-.1,yaw));pitch=Math.max(.83,pitch)}
   const dpr=Math.min(devicePixelRatio,2);
   surface.width=w*dpr;surface.height=h*dpr;g.setTransform(dpr,0,0,dpr,0,0);
   points=names.map((_,i)=>{
     const row=Math.floor(i/(portrait?2:4)),col=portrait?i%2:i%4;
     return [(row%2?-1:1)*(portrait?(col-.5)*3.4:(col-1.5)*2.95),0,portrait?(row-1.5)*3.2:(row-.5)*3.9];
   });
   scale=Math.min(w/(portrait?6.9:13),h/(portrait?10.8:6.8));
   board.style.setProperty('--device',scale*1.35+'px');
   draw();
 }
 function animate(now){
   if(!map.open||paused)return;
   if(now-last>=32){clock+=Math.min(.1,(now-last)/1000);last=now;draw()}
   frame=requestAnimationFrame(animate);
 }
 function playback(){
   cancelAnimationFrame(frame);last=performance.now();
   pause.textContent=paused?'Play':'Pause';
   if(!paused)frame=requestAnimationFrame(animate);
 }
 $('#open-map').onclick=()=>{
   map.showModal();fit();playback();
 };
 map.querySelector('.close').onclick=()=>map.close();
 map.onclose=()=>cancelAnimationFrame(frame);
 pause.onclick=()=>{paused=!paused;playback()};
 rule.onclick=()=>{
   deny=!deny;rule.textContent=deny?'Allow traffic':'Deny traffic';
   clock=deny?5.45:0;draw();
 };
 board.onpointerdown=e=>{
   if(e.target!==board)return;
   board.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];
 };
 board.onpointermove=e=>{
   if(!drag)return;
   const limit=portrait?.1:.31;
   yaw=Math.max(-limit,Math.min(limit,drag[2]+(e.clientX-drag[0])/w));
   pitch=Math.max(portrait?.83:.55,Math.min(.92,drag[3]+(e.clientY-drag[1])/h));
   draw();
 };
 board.onlostpointercapture=()=>{drag=null};
 new ResizeObserver(fit).observe(board);
}
installMap();
