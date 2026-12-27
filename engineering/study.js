'use strict';
const $ = id => document.getElementById(id);
const contents = document.querySelector('.contents');
const toggle = contents.querySelector('button');
const links = [...contents.querySelectorAll('a')];
const chapters = links.map(link => document.querySelector(link.hash));
function highlightChapter(){
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? links.length - 1 : Math.max(0,chapters.findLastIndex(section =>
    section.getBoundingClientRect().top <= Math.max(125,innerHeight * .3)));
  if(links[active].hasAttribute('aria-current'))return;
  links.forEach(link=>link.removeAttribute('aria-current'));
  links[active].setAttribute('aria-current','location');
  $('currentSection').textContent=links[active].lastChild.textContent;
}
toggle.onclick=()=>toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',event=>{
  if(!toggle.contains(event.target))toggle.setAttribute('aria-expanded','false');
});
contents.addEventListener('keydown',event=>{
  if(event.key==='Escape'){toggle.setAttribute('aria-expanded','false');toggle.focus();}
});
window.addEventListener('scroll',highlightChapter,{passive:true});
new ResizeObserver(highlightChapter).observe(document.querySelector('main'));
highlightChapter();
const symbols = {
  bridge:'M-19-13H19V13H-19ZM-19 13L19-13M-14-6H-5M4 6Q7 0 10 6T16 6',
  L:'M-23 0H-18a6 7 0 0 1 12 0a6 7 0 0 1 12 0a6 7 0 0 1 12 0H23',
  C:'M-23 0H-4M-4-13V13M4-13V13M4 0H23',
  ac:'M-22 0Q-11-23 0 0T22 0',
  tx:'M-24 0H-16M16 0H24M-5 11a11 11 0 1 1 .1 0M5 11a11 11 0 1 1 .1 0',
  pv:'M-22 12L-16-10H16L22 12ZM-19 1H19M-6-10L-8 12M6-10L8 12',
  wind:'M0 0L-4-17L1-13L0 0L16 4L12 7L0 0L-13 12L-14 7ZM0 2V16',
  pwm:'M-24 8H-14V-8H-3V8H8V-8H19V8H24',
  R:'M-24 0H-18L-13-7L-7 7L0-7L7 7L13-7L18 0H24'
};
const branch = n => 'Series RLC Branch' + (n || '');
// Block name, symbol, display rating, subsystem index, model field, explanation.
const components = {
  A:['Bridge A','bridge','6 IGBTs',0,'IGBT','Switches 0–5. Values shown for the first IGBT.'],
  B:['Bridge B','bridge','6 IGBTs',0,'IGBT6','Switches 6–11. Values shown for IGBT6.'],
  old:['DC link','C','220 µF',0,branch(3),'One capacitor connects both rails.'],
  L1:['L₁','L','25 mH',0,branch(10),'Upper rail inductor.'],
  L2:['L₂','L','25 mH',0,branch(11),'Lower rail inductor.'],
  C1:['C₁','C','440 µF',0,branch(12),'Upper left to lower right.'],
  C2:['C₂','C','440 µF',0,branch(3),'Lower left to upper right.'],
  link:['DC link','C','77 mF',0,branch(13),'The voltage probe is across this capacitor.'],
  pv:['PV array','pv','10 × 40 modules',1,'PV Array1','213.15 W per module at standard test conditions.'],
  pwm:['PWM','pwm','1,080 Hz',1,'PWM Generator','The controller varies the switch duty cycle.'],
  boost:['Boost inductor','L','35 mH',1,branch(2),'The output has a 220 µF capacitor and a 100 Ω load.'],
  inv:['Inverter','bridge','6 MOSFETs',1,'Mosfet','Three legs, two switches per leg.'],
  wind:['Turbine','wind','1.5 MW',2,'Wind Turbine1','The file sets wind speed to −5 m/s and pitch to 0°.'],
  gen:['Generator','ac','8.1 kVA',2,'Synchronous Machine pu Standard','Nominal parameters are in VA, V and Hz.'],
  rect:['Rectifier','bridge','6 diodes',2,'Diode1','First diode in the three-phase bridge.'],
  load:['DC load','R','100 Ω',2,branch(8),'A 770 µF capacitor connects across the resistor.'],
  grid:['AC source','ac','50 Hz',0,'Three-Phase Source','The voltage expression is preserved as entered.'],
  tx:['Transformer','tx','330 kVA each',0,'Linear Transformer','One per phase. Winding values are voltage, resistance and inductance in SI units.'],
  filter:['Filter','L','1 mH',0,branch(0),'One of six series inductors.'],
  end:['Load 3','R','10 Ω per phase',5,branch(0),'Three RL branches, each with 0.1 mH inductance.']
};
const row = ids => [960,164,'M110 82H850',ids.map((id,i)=>[id,110+i*246,82])];
const diagrams = {
  early:[960,270,'M110 60H850V210H110ZM480 60V210',[['A',110,135,220],['old',480,135],['B',850,135,220]]],
  final:[960,480,'M110 64H850V416H110ZM214 64L644 416M214 416L644 64M690 64V416',
    [['A',110,240,430],['B',850,240,430],['L1',450,64],['L2',450,416],['C1',300,174],['C2',300,306],['link',690,240]]],
  solar:[960,283,'M110 82H850M110 82V218H356V82',[['pv',110,82],['boost',356,82],['inv',850,82],['pwm',356,218]]],
  wind:row(['wind','gen','rect','load']),
  line:row(['grid','tx','filter','end'])
};
const fields = ['NominalPower','winding1','winding2','Voltage','Frequency','Resistance','Inductance','Capacitance','Ron','Vf','Nser','Npar','Pm','Voc','Isc','Fc','Pnom','wind_base','NominalParameters'];
for (const section of document.querySelectorAll('.circuit')) {
  const name=section.dataset.scene;
  const [w,h,path,nodes]=diagrams[name];
  const blocks=nodes.map(([id,x,y,height=104])=>{
    const [title,icon,rating]=components[id];
    const width=id==='link'||id==='C1'||id==='C2'?124:166;
    return `<g transform="translate(${x} ${y})" role="button" tabindex="0" aria-label="${title}" data-id="${id}">
      <rect x="${-width/2}" y="${-height/2}" width="${width}" height="${height}" rx="4"/>
      <path class="symbol" transform="translate(0 -22)" d="${symbols[icon]}"/>
      <text y="13">${title}</text><text y="35" class="sub">${rating}</text></g>`;
  });
  section.insertAdjacentHTML('beforeend',`<div class="overflow"><svg viewBox="0 0 ${w} ${h}" aria-label="${section.querySelector('h3').textContent}">
    <path d="${path}"/><path class="flow" d="${path}"/>${blocks.join('')}</svg><div class="info"><strong></strong><span></span></div></div>`);
  const groups=section.querySelectorAll('g');
  for (const g of groups) {
    const [title,,,idx,key,description]=components[g.dataset.id];
    const block=(name==='early'?systems:finalSystems)[idx].blocks[key];
    const values=fields.filter(k=>k in block && (!block.BranchType || !['Resistance','Inductance','Capacitance'].includes(k) || block.BranchType.includes(k==='Inductance'?'L':k[0])))
      .map(k=>`${k}: ${block[k]}`).join(' · ');
    function inspect(){
      groups.forEach(el=>el.classList.toggle('chosen',el===g));
      section.querySelector('strong').textContent=title;
      section.querySelector('.info span').textContent=`${description} ${values}`;
    }
    g.onpointerenter=g.onfocus=g.onclick=inspect;
    g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect();}};
  }
  groups[name==='early'?1:name==='final'?4:0].onclick();
}

const signals = {
  boost:'Live · Solar boost', wind:'Live · Generator reference', gateA:'Live · Bridge A gates', gateB:'Live · Bridge B gates',gatePV:'Live · Solar inverter gates',
  '30PV':'Solar · Start-up',HDV_PV:'Solar · PV array',HDBoost:'Solar · Boost voltage',HDLeft:'Solar AC · Left',HDRight:'Solar AC · Right',
  '36Left':'Wind AC · Left','36Right':'Wind AC · Right',HDRectifier:'Wind · Rectifier',
  HDVab:'Grid · Line voltages',HDIab:'Grid · Line currents',HDVdc:'Grid · DC link',
  '32Boost':'Fig. 32 · Boost','34Left':'Fig. 34 · Left','34Right':'Fig. 34 · Right','37Rectifier':'Fig. 37 · Rectifier',
  '39Vab':'Fig. 39 · Voltage','39Iab':'Fig. 39 · Current','39Vdc':'Fig. 39 · DC link'
};
for(const [key,label] of Object.entries(signals)) $('signal').add(new Option(label,key));
const delays={'0':0,'0.01':.01,'0.02/3':.02/3,'(0.02/3)':.02/3,'(0.02/3)+0.01':.02/3+.01,'(0.02/3)+(0.02/3)':.04/3,'(0.02/3)+(0.02/3)+0.01':.04/3+.01};
function gateSettings(id){
  const pv=id==='gatePV',sys=finalSystems[pv?1:0];
  return Array.from({length:6},(_,i)=>{
    const name=(pv?'Mosfet':'IGBT')+((i+(id==='gateB'?6:0))||'');
    const net=sys.nets.find(line=>line.some(([block,port])=>block===name&&port==='in:1'));
    const pulse=sys.blocks[net.find(([n])=>n.startsWith('Pulse Generator'))[0]];
    return {name,period:+pulse.Period,width:+pulse.PulseWidth/100,delay:delays[pulse.PhaseDelay||'0']};
  });
}
const wave=$('wave'),ctx=wave.getContext('2d');
let source,labels,rows,channels,tick,current,voltage,elapsed,index,live;
let playing=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=value=>Number(value.toPrecision(5)).toString();
const dt=+finalSystems[0].blocks.powergui.SampleTime;
const solar=finalSystems[1].blocks;
const L=+solar[branch(2)].Inductance,C=+solar[branch(1)].Capacitance,R=+solar[branch(0)].Resistance;
const pv=solar['PV Array1'];
const [,lineRms,frequency]=finalSystems[2].blocks['Synchronous Machine pu Standard'].NominalParameters.match(/\d+/g).map(Number);
// Averaged boost stage. The panel curve approximates STC behaviour at fixed temperature.
function advance(steps){
  const q=1-$('duty').value/100;
  for(let i=0;i<steps;i++){
    const t=++tick*dt;
    if(source==='boost'){
      const sun=+$('sun').value*($('cloud').checked && t%1.6>.8 ? .68 : 1);
      const isc=pv.Isc*pv.Npar*sun/1000;
      const openVoltage=pv.Nser*(+pv.Voc+pv.Ncell*pv.nI*.0257*Math.log(sun/1000));
      const vin=openVoltage*Math.max(0,1-(current/isc)**12);
      current=Math.max(0,current+dt*(vin-q*voltage)/L);
      voltage=Math.max(0,voltage+dt*(q*current-voltage/R)/C);
      if(tick%10===0)rows.push([t,voltage,vin,current,voltage**2/R/1000,sun]);
    } else if(source==='wind'){
      const phases=[0,1,2].map(k=>lineRms*Math.sqrt(2/3)*Math.sin(2*Math.PI*(frequency*t-k/3)));
      rows.push([t,...phases,Math.max(...phases)-Math.min(...phases)]);
    } else {
      rows.push([t,...channels.map(g=>{
        const time=t-g.delay+1e-12;
        return +(time>=0 && time%g.period<g.width*g.period);
      })]);
    }
  }
  const size=source==='boost'?4000:2000;
  if(rows.length>size)rows.splice(0,rows.length-size);
  index=rows.length-1;
}
function load(id){
  source=id;
  $('signal').value=id;
  live=!archive[id];
  tick=current=voltage=elapsed=index=0;
  $('controls').hidden=id!=='boost';
  if(live){
    channels=id.startsWith('gate')?gateSettings(id):[];
    labels=id==='boost'?['Output (V)','PV voltage (V)','Inductor (A)','Load (kW)','Sun (W/m²)']:id==='wind'?['Phase A (V)','Phase B (V)','Phase C (V)','Ideal rectifier (V)']:channels.map(g=>g.name);
    rows=[];
    advance(id==='boost'?40000:2000);
    $('caption').textContent=id==='boost'?'Live calculation · Averaged boost model at fixed temperature, manual duty, 50 µs step. The passing cloud reduces sunlight by 32% every 1.6 s.':'Live calculation · Ideal gate commands from the saved pulse periods, widths and phase delays. 1 means on.';
    if(id==='wind')$('caption').textContent='Live reference · Balanced phases at the generator’s nominal 400 V line-to-line, 50 Hz. Ideal six-diode output before filtering. This calculation excludes turbine dynamics.';
  }else{
    [labels,rows]=archive[id];
    $('caption').textContent='Scope replay · Approximate samples digitized from '+(id.startsWith('HD')?'the full-size capture.':`report figure ${id.slice(0,2)}.`)+' Eight seconds per sweep. '+(/Left|Right/.test(id)?'Units were omitted in the original. A, B and C identify rows.':'Narrow peaks may be underestimated.');
  }
  $('channel').replaceChildren(...labels.map((label,i)=>new Option(label,i)));
  paint();
}
function paint(){
  const w=wave.clientWidth,h=wave.clientHeight,dpr=Math.min(2,devicePixelRatio);
  if(!w)return;
  if(wave.width!==Math.round(w*dpr)||wave.height!==Math.round(h*dpr)){
    wave.width=Math.round(w*dpr);wave.height=Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const col=+$('channel').value+1,first=rows[0][0],span=rows.at(-1)[0]-first;
  let lo=Infinity,hi=-Infinity;
  for(const r of rows){lo=Math.min(lo,r[col]);hi=Math.max(hi,r[col]);}
  const gap=Math.max((hi-lo)*.1,Math.abs(hi)*.01,.001);
  lo-=gap;hi+=gap;
  const X=t=>60+(w-74)*(t-first)/span,Y=v=>16+(h-54)*(hi-v)/(hi-lo);
  ctx.font='12px Consolas,monospace';ctx.fillStyle='#bbb';ctx.strokeStyle='#333';ctx.lineWidth=1;ctx.beginPath();
  const nx=w<470?2:6;
  for(let i=0;i<=nx;i++){
    const t=first+span*i/nx,x=X(t);
    ctx.moveTo(x,16);ctx.lineTo(x,h-38);
    ctx.textAlign=i===nx?'right':'center';ctx.fillText(t.toFixed(span<1?4:2)+' s',x,h-12);
  }
  for(let i=0;i<=5;i++){
    const v=lo+(hi-lo)*i/5,y=Y(v);
    ctx.moveTo(60,y);ctx.lineTo(w-14,y);ctx.textAlign='right';ctx.fillText(fmt(v),52,y+4,50);
  }
  ctx.stroke();ctx.beginPath();ctx.strokeStyle='#fff';ctx.lineWidth=1.55;
  for(const r of rows)ctx.lineTo(X(r[0]),Y(r[col]));
  ctx.stroke();
  const row=rows[index],x=X(row[0]);
  ctx.strokeStyle='#aaa';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,16);ctx.lineTo(x,h-38);ctx.stroke();
  ctx.fillStyle='white';ctx.beginPath();ctx.arc(x,Y(row[col]),4,0,2*Math.PI);ctx.fill();
  const values=[row[0].toFixed(5)+' s',...labels.map((name,i)=>`${name}  ${fmt(row[i+1])}`)];
  $('readings').replaceChildren(...values.map(value=>{
    const span=document.createElement('span');span.textContent=value;return span;
  }));
  $('play').textContent=playing?'Pause':'Run';
  if($('table').closest('details').open){
    const start=Math.max(0,Math.min(index-2,rows.length-5));
    $('table').replaceChildren();
    [['Time (s)',...labels],...rows.slice(start,start+5)].forEach((r,i)=>{
      const tr=$('table').insertRow();
      if(i && start+i-1===index)tr.className='picked';
      r.forEach(value=>tr.insertCell().textContent=typeof value==='number'?fmt(value):value);
    });
  }
}
function scrub(i){
  playing=false;
  index=Math.min(rows.length-1,Math.max(0,i));
  elapsed=index/(rows.length-1)*8000;
  paint();
}
function pointer(e){scrub(Math.round((e.clientX-wave.getBoundingClientRect().left-60)/(wave.clientWidth-74)*(rows.length-1)));}
wave.onpointerdown=pointer;
wave.onpointermove=e=>{if(e.buttons===1)pointer(e);};
wave.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();scrub(index+(e.key==='ArrowRight'?1:-1));}
};
$('play').onclick=()=>{playing=!playing;paint();};
$('reset').onclick=()=>load(source);
$('channel').onchange=paint;
$('signal').onchange=e=>load(e.target.value);
$('resultLink').onclick=()=>{load('HDVdc');scrub(rows.reduce((peak,r,i)=>r[1]>rows[peak][1]?i:peak,0));};
$('table').closest('details').ontoggle=paint;
$('download').onclick=()=>{
  const csv=[['time_s',...labels],...rows].map(r=>r.join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download=source+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
function settings(){
  $('irr').textContent=$('sun').value+' W/m²';
  $('pct').textContent=$('duty').value+'%';
}
$('sun').oninput=$('duty').oninput=settings;
settings();load('boost');
new ResizeObserver(paint).observe(wave);
let last=performance.now(),visible=false;
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe($('scope'));
function frame(now){
  if(now-last>=32){
    const ms=Math.min(250,now-last);last=now;
    if(playing&&visible&&!document.hidden){
      if(live)advance(Math.round(ms/1000/dt));
      else {elapsed=(elapsed+ms)%8000;index=Math.floor(elapsed/8000*rows.length);}
      paint();
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
