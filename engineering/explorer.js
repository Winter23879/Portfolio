(() => {

const $=id=>document.getElementById(id),plot=$('plot'),ns='http://www.w3.org/2000/svg';
const labels=['Grid & bridges','Hybrid plant','Wind','Load 1','Load 2','Load 3'];
function describeCircuit(i, earlier) {
 const circuits = [
  earlier
   ? ['Grid converter with a shared DC link', 'Two six-switch bridges share a 220 µF capacitor. It stores energy as power passes between the bridges.']
   : ['Grid converter with a Z-source link', 'Two inductors and two crossed capacitors connect the bridges. This network lets the converter raise the DC voltage through controlled switching.'],
  ['Hybrid wind and solar plant', 'The solar branch raises the panel voltage through a boost converter. The wind branch converts the generator’s three-phase output to DC.'],
  ['Wind turbine and rectifier', 'The turbine drives a synchronous generator. Six diodes convert its AC output to DC, and a capacitor smooths the voltage across the load.']
 ];
 const [title, purpose] = circuits[i] || [
  `Three-phase load ${i - 2}`,
  `This load draws power at the ${i === 5 ? 'receiving' : 'sending'} end of the line. Each phase has a 10 Ω resistor in series with a 0.1 mH inductor.`
 ];
 $('circuitTitle').textContent=title;
 $('circuitPurpose').textContent=purpose;
}
let sys,idx,locked=false,active,scale=1;
function add(tag,parent,attrs){let e=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e}
function short(b){
 const n=b.Name;
 return b.BranchType||b.GotoTag||b.Value||({DiscretePulseGenerator:'∏',Scope:'∿',Product:'×',Sum:'Σ',Switch:'↗',UnitDelay:'z⁻¹',Demux:'⋮',BusSelector:'⋮',Display:'123',PMIOPort:'◉',Gain:'▷',Memory:'M',Saturate:'S',Terminator:'⊣'})[b.BlockType]||n.replace('Three-Phase V-I Measurement','V / I').replace('Three-Phase Source','AC ~').replace('Synchronous Machine pu Standard','SG').replace('Wind Turbine1','Wind turbine').replace('Hybrid System (PV & Wind)','PV+W').replace('Subsystem','Wind').replace('Linear Transformer','T').replace('Pulse Generator','P').replace('Voltage Measurement','V').replace('Voltage Meurement','V').replace('Microgrid Parameters','Scope').replace('Source Parameters','∿').replace('Mosfet','M').replace('Diode','▷|').replace('IGBT','Q').replace('Ground','⏚')
}
function info(n){
 active=n;const b=sys.blocks[n];$('block').textContent=n;$('kind').textContent=b.BlockType+' · SID '+b.SID;
 $('picker').value=n;$('lock').textContent=locked?'Unpin':'Pin';
 $('inside').hidden=!b.inside;$('inside').onclick=()=>openSystem(($('version').selectedIndex?systems:finalSystems).findIndex(x=>x.title===b.inside));
 const keys='BranchType Resistance Inductance Capacitance Value Gain Inputs OutputSignals GotoTag ModuleName Npar Nser Pm Voc Isc Vm Im SimulationMode SampleTime Frequency Voltage Pnom NominalParameters NominalPower winding1 winding2 RmLm Ron Vf pitch_angle Winding1 Winding2 wind_base Period PulseWidth PhaseDelay Fc GeneratorMode Ports'.split(' ');
 const parts=keys.filter(k=>k in b&&(!b.BranchType||!['Resistance','Inductance','Capacitance'].includes(k)||b.BranchType.includes(k==='Inductance'?'L':k[0]))).map(k=>k+': '+b[k]);
 $('stats').textContent=parts.join('\n')||'See block fields for saved properties.';
 $('raw').textContent=Object.entries(b).map(([k,v])=>k+': '+v).join('\n');
 const linked=new Set();$('neighbors').replaceChildren();
 sys.nets.forEach((net,i)=>{
 const own=net.filter(t=>t[0]===n);$('net'+i).classList.toggle('hot',!!own.length);if(!own.length)return;
 let d=document.createElement('div');d.textContent='Line '+(i+1)+' · '+own.map(t=>t[2]+' '+t[1]).join(', ');$('neighbors').append(d);
 for(const [name,p] of net)if(name!==n){linked.add(name);let btn=document.createElement('button');btn.textContent=name+' : '+p;btn.onclick=()=>pin(name);$('neighbors').append(btn)}
 });
 plot.querySelectorAll('g').forEach(g=>{g.classList.toggle('related',linked.has(g.dataset.n));g.classList.toggle('chosen',g.dataset.n===n)});
}
function pin(n){locked=true;info(n);$('block').parentElement.scrollTop=0}
function openSystem(i){
 describeCircuit(i, $('version').selectedIndex === 1);
 idx=i;sys=($('version').selectedIndex?systems:finalSystems)[i];locked=false;plot.replaceChildren();$('picker').replaceChildren();
 [...$('tabs').children].forEach((e,j)=>e.classList.toggle('on',i===j));
 const boxes=Object.values(sys.blocks).map(b=>JSON.parse(b.Position)),centers={};
 const bounds=[0,1].map(k=>Math.min(...boxes.map(a=>a[k]))-20),size=[0,1].map(k=>Math.max(...boxes.map(a=>a[k+2]))-bounds[k]+20);
 plot.setAttribute('viewBox',[...bounds,...size].join(' '));
 const blocks=Object.values(sys.blocks);
 blocks.forEach((b,i)=>{const [x,y,r,t]=boxes[i];centers[b.Name]=[(x+r)/2,(y+t)/2]});
 sys.nets.forEach((net,i)=>{
 const points=net.map(([n])=>centers[n]),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2;
 const flat=Math.max(...xs)-Math.min(...xs)>Math.max(...ys)-Math.min(...ys);
 add('path',plot,{id:'net'+i,d:points.map(([a,b])=>`M${a} ${b}`+(flat?`V${y}H${x}`:`H${x}V${y}`)).join(' ')});
 });
 blocks.forEach((b,j)=>{
 const [x,y,r,t]=boxes[j],w=r-x,h=t-y,[cx,cy]=centers[b.Name],label=short(b);
 const g=add('g',plot,{'data-n':b.Name,tabindex:0,role:'button','aria-label':b.Name});
 add('rect',g,{x,y,width:w,height:h,rx:Math.min(5,w/4)});
 const text=add('text',g,{x:cx,y:cy,'dominant-baseline':'middle'});text.style.fontSize=Math.min(15,h*.72,(w-2)/(.59*label.length))+'px';text.textContent=label;
 g.onpointerenter=g.onfocus=()=>{if(!locked)info(b.Name)};
 g.onclick=()=>{if(locked&&active===b.Name&&b.inside)$('inside').click();else pin(b.Name)};
 g.onkeydown=e=>{if(e.key==='Enter')g.onclick()};
 $('picker').add(new Option(b.Name,b.Name));
 });
 $('count').textContent=blocks.length+' blocks · '+sys.nets.length+' lines · '+sys.title;
  zoom(1);info(['Series RLC Branch3','PV Array1','Wind Turbine1'][i]||blocks[0].Name)
}
labels.forEach((l,i)=>{let b=document.createElement('button');b.textContent=l;b.onclick=()=>openSystem(i);$('tabs').append(b)});
$('lock').onclick=()=>{locked=!locked;info(active)};$('picker').onchange=e=>pin(e.target.value);
function zoom(s){
 const frame=$('scroll');
 const ratio=Math.max(1,Math.min(4,s))/scale;
 const x=(frame.scrollLeft+frame.clientWidth/2)*ratio-frame.clientWidth/2;
 const y=(frame.scrollTop+frame.clientHeight/2)*ratio-frame.clientHeight/2;
 scale=Math.max(1,Math.min(4,s));
 plot.style.width=plot.style.height=scale*100+'%';
 frame.scrollTo(x,y);
}
$('plus').onclick=()=>zoom(scale+.4);$('minus').onclick=()=>zoom(scale-.4);$('fit').onclick=()=>zoom(1);
$('version').onchange=()=>openSystem(idx);
openSystem(0);
})();
