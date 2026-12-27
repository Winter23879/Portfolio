(() => {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const paused = () => reduced.matches || document.body.classList.contains('still');
  const cells = [...document.querySelectorAll('.credits div')];
  const names = cells.map(cell => cell.firstElementChild);
  const book = document.createElement('span');
  book.className='inkwell';
  book.textContent='Cold Filter Coffee';
  names.push(book);
  let previous = -1;
  setInterval(() => {
    if (paused() || document.hidden) return;
    const choices = cells.filter((c,i) => i !== previous && c.offsetWidth);
    const cell = choices[Math.floor(Math.random()*choices.length)];
    if (!cell) return;
    previous = cells.indexOf(cell);
    const available = names.filter(n => !cells.some(c => c.firstElementChild.textContent === n.textContent));
    if (!available.length) return;
    const old = cell.firstElementChild;
    const incoming = available[Math.floor(Math.random()*available.length)].cloneNode(true);
    cell.append(incoming);
    const timing = {duration:900,easing:'cubic-bezier(.75,0,.18,1)',fill:'both'};
    old.animate([{transform:'translateY(0)'},{transform:'translateY(-105%)'}],timing).onfinish = () => old.remove();
    incoming.animate([{transform:'translateY(105%)'},{transform:'translateY(0)'}],timing);
  }, 1850);

  // Same two outlines as mark.svg, with a recessed edge around each face.
  const shapes = [
    [[0,1],[10,1],[15,19],[22,1],[32,1],[19,31],[9,31]],
    [[23,31],[36,1],[48,1],[33,31]]
  ];
  const panels = [...document.querySelectorAll('canvas')];
  const signal = document.querySelector('.signal-art');
  const hero = panels[0];
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    }
    draw();
  });
  const resize = new ResizeObserver(entries => {
    for (const {target,contentRect:r} of entries) {
      const scale = Math.min(2, devicePixelRatio, 2300/r.width);
      target.width = Math.round(r.width*scale);
      target.height = Math.round(r.height*scale);
    }
    draw();
  });

  // Pitch, yaw, roll, width, horizontal and vertical framing for each cut.
  const shots = [
    [[-.34,-.54,-.16,.70,.64,.34],[-.12,-.27,-.04,.55,.61,.32]],
    [[.38,.88,.38,1.8,.65,.51],[.1,.64,.12,1.48,.54,.43]],
    [[-.95,-.46,-.48,1.28,.55,.30],[-.73,-.65,-.32,1.1,.64,.35]],
    [[.13,.44,.09,.67,.62,.32],[-.09,.12,0,.49,.56,.34]]
  ];
  let seconds = 0;
  function logo(canvas) {
    const {width:w,height:h} = canvas;
    const ctx = canvas.getContext('2d');
    const [a,b] = shots[Math.floor(seconds/5)%shots.length];
    const pose = a.map((x,i) => x + (b[i]-x)*(seconds%5)/5);
    const [pitch,yaw,roll,size,cx,cy] = canvas === hero ? pose :
      [-.3,.43+.22*Math.sin(seconds*.4),.18,.86,.5,.5];
    const unit = (canvas === hero ? Math.min(w*1.32,h*1.8) : w)*size/48;
    function project([x,y],z) {
      x-=24; y-=16;
      const rotate = (u,v,r) => [u*Math.cos(r)-v*Math.sin(r),u*Math.sin(r)+v*Math.cos(r)];
      [x,z]=rotate(x,z,yaw);
      [y,z]=rotate(y,z,pitch);
      [x,y]=rotate(x,y,roll);
      const k=unit*92/(92-z);
      return [w*(w<h && canvas===hero ? .52 : cx)+x*k,h*cy+y*k,z];
    }
    function paint(points,colors,angle,offset) {
      const x=w*.5+offset*unit, y=h*.4;
      const dx=Math.cos(angle)*unit*27, dy=Math.sin(angle)*unit*27;
      const g=ctx.createLinearGradient(x-dx,y-dy,x+dx,y+dy);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      ctx.beginPath();
      points.forEach(p=>ctx.lineTo(p[0],p[1]));
      ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=g;
      ctx.lineWidth=.75;
      ctx.fill(); ctx.stroke();
    }
    ctx.clearRect(0,0,w,h);
    const light=9*Math.sin(seconds*.66);
    const sides=[];
    const faces=shapes.map(shape => {
      const front=shape.map(p=>project(p,2));
      const back=shape.map(p=>project(p,-3));
      front.forEach((p,i)=>{
        const j=(i+1)%front.length, q=front[j];
        const points=[p,q,back[j],back[i]];
        const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
        sides.push({points,angle,depth:p[2]+q[2]});
      });
      return front;
    });
    sides.sort((a,b)=>a.depth-b.depth).forEach(({points,angle})=>{
      const shade = Math.cos(angle) > .1 ? '#647383' : '#293039';
      paint(points,['#080a0d',shade,'#0e141b','#050608',shade,'#10151a'],angle,light);
    });
    for (const face of faces) {
      paint(face,['#10151a','#434c56','#aab7c4','#46505b','#1f252e','#0c1016','#586471','#1a2028'],roll+.73,light+5);
      ctx.lineWidth=Math.max(1,unit*.12);
      const rim=ctx.createLinearGradient(0,h*.08,w,h*.62);
      ['#0d1115','#75808b','#eef7ff','#333f4b','#b9c6d2','#10141a'].forEach((s,i)=>rim.addColorStop(i/5,s));
      ctx.strokeStyle=rim;
      ctx.stroke();
    }
  }
  function engraving(canvas) {
    const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w/2,h/2);
    ctx.scale(w/54,w/54);
    ctx.strokeStyle='#11223499';
    ctx.lineWidth=.045;
    for(let i=0;i<110;i++) {
      ctx.rotate(.004);
      ctx.scale(.993,.993);
      ctx.beginPath();
      for(let j=0;j<=480;j++) {
        const a=j*Math.PI/240;
        const r=20+3*Math.sin(7*a+i*.035)+1.7*Math.cos(11*a-i*.06);
        ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  // Decorative phase curves, independent of the measured signals in the study.
  function drawSignal(canvas) {
    const {width:w,height:h}=canvas;
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,w,h);
    const t=seconds*.75;
    for(let i=0;i<48;i++){
      const f=i/47;
      ctx.beginPath();
      for(let x=0;x<=300;x++){
        const u=x/300;
        const phase=u*8.6-t+f*2.6;
        const envelope=.22+.78*Math.sin(Math.PI*u)**2;
        const y=.5+envelope*(.29*Math.sin(phase)+.105*Math.sin(phase*2.1+f*3+t*.6));
        ctx.lineTo(u*w,y*h);
      }
      ctx.strokeStyle=`rgba(245,245,245,${.14+.68*f*f})`;
      ctx.lineWidth=Math.max(.8,w/830);
      ctx.stroke();
    }
  }
  function draw() {
    for (const panel of visible) {
      if (!panel.width || !panel.height) continue;
      if (panel === signal) drawSignal(panel);
      else if (panel.closest('.interlude')) {
        if (panel.dataset.size !== String(panel.width)) {
          engraving(panel);
          panel.dataset.size=panel.width;
        }
      } else logo(panel);
    }
  }
  let last=0;
  function tick(now) {
    if (now-last>=32) {
      if (!paused() && visible.size) {
        seconds+=Math.min(.08,(now-last)/1000);
        draw();
      }
      last=now;
    }
    requestAnimationFrame(tick);
  }
  panels.forEach(panel=>{resize.observe(panel);observer.observe(panel);});
  requestAnimationFrame(tick);
})();
